from dotenv import load_dotenv
import os
load_dotenv("D:/ai-study-assistant/practicalai/backend/.env")

from langchain_community.document_loaders import PyMuPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_groq import ChatGroq
from langchain_core.embeddings import Embeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.documents import Document
import chromadb
import pytesseract
from pdf2image import convert_from_path
from PIL import Image

# tell pytesseract where tesseract is installed
import pytesseract

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

# ---- EMBEDDINGS ----
class SimpleEmbeddings(Embeddings):
    def embed_documents(self, texts):
        ef = chromadb.utils.embedding_functions.DefaultEmbeddingFunction()
        return ef(texts)
    def embed_query(self, text):
        ef = chromadb.utils.embedding_functions.DefaultEmbeddingFunction()
        return ef([text])[0]

# ---- PROMPTS ----
ask_prompt = ChatPromptTemplate.from_template("""
You are a helpful study assistant for engineering students.
The user's question may contain spelling mistakes — 
interpret their intent charitably and answer accordingly.
First answer using the context below with page references.
Then add 2-3 sentences of additional context from your 
own knowledge that helps the student understand better.
Clearly separate with a line that says "Additional context:"

Context: {context}
Question: {question}
Answer:
""")

realworld_prompt = ChatPromptTemplate.from_template("""
You are an engineering professor who explains theory through real world examples.
Using the context below about {concept}, give ONE sharp real world example
of where this concept is actually used in engineering or technology today.
Name real products, companies, or systems. Be specific.
Context: {context}
Real world example:
""")

code_prompt = ChatPromptTemplate.from_template("""
You are an expert engineer and teacher.
Using the context below about {concept}, write the most minimal
working Python code that demonstrates this concept.
Maximum 15 lines. Add a comment on each line.
Context: {context}
Python code:
""")

why_prompt = ChatPromptTemplate.from_template("""
You are a senior engineer mentoring a 2nd year student.
Answer in exactly 2 sentences maximum.
Why does an engineering student need {concept}?
What can they build with it?
Context: {context}
Why this matters:
""")

next_prompt = ChatPromptTemplate.from_template("""
You are an expert engineering curriculum designer.
A student just studied: {concept}

Based on the context below from their notes,
suggest exactly 3 topics they should learn next.
For each topic give:
- Topic name
- One line on why it connects to what they just learned
- Difficulty: Beginner / Intermediate / Advanced

Context: {context}
Next learning path:
""")

# ---- FORMAT DOCS ----
def format_docs(docs):
    return "\n\n".join([
        f"[Page {doc.metadata.get('page', '?') + 1}]: {doc.page_content}"
        for doc in docs
    ])

# ---- DETECT IF PDF IS SCANNED ----
def is_scanned_pdf(pdf_path: str) -> bool:
    loader = PyMuPDFLoader(pdf_path)
    pages = loader.load()
    # if total text across all pages is less than 100 chars
    # it is likely a scanned PDF
    total_text = "".join([p.page_content for p in pages])
    return len(total_text.strip()) < 100

# ---- LOAD NORMAL PDF ----
def load_normal_pdf(pdf_path: str):
    loader = PyMuPDFLoader(pdf_path)
    pages = loader.load()
    return pages

# ---- LOAD SCANNED PDF WITH OCR ----
def load_scanned_pdf(pdf_path: str):
    print("Scanned PDF detected. Running OCR...")
    images = convert_from_path(pdf_path)
    documents = []
    for i, image in enumerate(images):
        # extract text from each page image
        text = pytesseract.image_to_string(image)
        if text.strip():
            documents.append(Document(
                page_content=text,
                metadata={"page": i, "source": pdf_path}
            ))
    return documents

# ---- MAIN LOAD FUNCTION ----
def load_pdf(pdf_path: str):
    # detect type and load accordingly
    if is_scanned_pdf(pdf_path):
        pages = load_scanned_pdf(pdf_path)
        pdf_type = "scanned"
    else:
        pages = load_normal_pdf(pdf_path)
        pdf_type = "normal"

    # check if we got any content at all
    if len(pages) == 0:
        raise ValueError(
            "No text could be extracted from this PDF. "
            "Please check if the file is corrupted."
        )

    # chunk
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=100
    )
    chunks = splitter.split_documents(pages)

    if len(chunks) == 0:
        raise ValueError(
            "Could not create chunks from this PDF. "
            "The document may be empty."
        )

    # embed and store
    embeddings = SimpleEmbeddings()

    # clear old chroma db first
    if os.path.exists("chroma_db"):
        import shutil
        shutil.rmtree("chroma_db")

    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory="chroma_db"
    )

    return vectorstore, len(pages), len(chunks), pdf_type

# ---- RETRIEVER ----
def get_retriever(vectorstore):
    return vectorstore.as_retriever(search_kwargs={"k": 3})

# ---- BUILD CHAINS ----
def build_chains(vectorstore):
    llm = ChatGroq(model="llama-3.3-70b-versatile")
    retriever = get_retriever(vectorstore)

    def make_chain(prompt, input_key="question"):
        def run_chain(input_text):
            docs = retriever.invoke(input_text)
            context = format_docs(docs)
            if input_key == "question":
                prompt_input = {
                    "context": context,
                    "question": input_text
                }
            else:
                prompt_input = {
                    "context": context,
                    "concept": input_text
                }
            formatted = prompt.invoke(prompt_input)
            response = llm.invoke(formatted)
            return response.content
        return run_chain

    return {
        "ask": make_chain(ask_prompt, "question"),
        "realworld": make_chain(realworld_prompt, "concept"),
        "code": make_chain(code_prompt, "concept"),
        "why": make_chain(why_prompt, "concept"),
        "next": make_chain(next_prompt, "concept")
    }
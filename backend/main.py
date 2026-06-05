from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
from rag import load_pdf, build_chains

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

chains = None
pdf_stats = {}

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global chains, pdf_stats

    # validate file type
    if not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    save_path = f"uploads/{file.filename}"
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        vectorstore, pages, chunks, pdf_type = load_pdf(save_path)
        chains = build_chains(vectorstore)
        pdf_stats = {
            "filename": file.filename,
            "pages": pages,
            "chunks": chunks,
            "type": pdf_type
        }
        return {"status": "ready", "stats": pdf_stats}

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

class QueryRequest(BaseModel):
    input: str

@app.post("/query")
async def query(req: QueryRequest):
    if not chains:
        raise HTTPException(
            status_code=400,
            detail="Upload a PDF first"
        )
    try:
        answer = chains["ask"](req.input)
        realworld = chains["realworld"](req.input)
        code = chains["code"](req.input)
        why = chains["why"](req.input)
        next_topics = chains["next"](req.input)

        return {
            "answer": answer,
            "realworld": realworld,
            "code": code,
            "why": why,
            "next": next_topics
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
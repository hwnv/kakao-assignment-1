from datetime import date as DateType
import os
from dotenv import load_dotenv

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import Boolean, Date, Integer, String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker
from pydantic import BaseModel

# .env 파일 로드
load_dotenv()

# DB 설정
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./todos.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

# DB 모델 (테이블 구조 정의)
class Todo(Base):
    __tablename__ = "todos"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    date: Mapped[DateType] = mapped_column(Date, nullable=False)
    content: Mapped[str] = mapped_column(String, nullable=False)
    finished: Mapped[bool] = mapped_column(Boolean, default=False)

# Pydantic 스키마 (요청/응답 데이터 구조 정의)
class TodoCreate(BaseModel):
    date: DateType
    content: str
    finished: bool = False

class TodoResponse(BaseModel):
    id: int
    date: DateType
    content: str
    finished: bool

    model_config = {"from_attributes": True}

class TodoUpdate(BaseModel):
    id: int
    content: str
    finished: bool = None

class TodoDelete(BaseModel):
    id: int

# 테이블 생성
Base.metadata.create_all(bind=engine)

# FastAPI 앱 생성
app = FastAPI(title="Todo API")

# FastAPI 앱 미들웨어 및 CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB 세션 의존성
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# GET: 전체 Todo 목록 조회
@app.get("/todos", response_model=list[TodoResponse])
def get_todos(db: Session = Depends(get_db)):
    todos = db.execute(select(Todo)).scalars().all()
    return todos

# POST: 새 Todo 생성
@app.post("/todos", response_model=TodoResponse, status_code=201)
def create_todo(todo: TodoCreate, db: Session = Depends(get_db)):
    try:
        db_todo = Todo(date=todo.date, content=todo.content, finished=todo.finished)
        db.add(db_todo)
        db.commit()
        db.refresh(db_todo)
        return db_todo
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Todo 생성 실패: {str(e)}")

# PUT: Todo 수정
@app.put("/todos/{todo_id}", response_model=TodoResponse)
def update_todo(todo_id: int, todo: TodoUpdate, db: Session = Depends(get_db)):
    db_todo = db.execute(select(Todo).where(Todo.id == todo_id)).scalar_one_or_none()
    if not db_todo:
        raise HTTPException(status_code=404, detail="Todo를 찾을 수 없습니다")
    try:
        db_todo.content = todo.content
        if todo.finished is not None:
            db_todo.finished = todo.finished
        db.commit()
        db.refresh(db_todo)
        return db_todo
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Todo 수정 실패: {str(e)}")

# DELETE: Todo 삭제
@app.delete("/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    db_todo = db.execute(select(Todo).where(Todo.id == todo_id)).scalar_one_or_none()
    if not db_todo:
        raise HTTPException(status_code=404, detail="Todo를 찾을 수 없습니다")
    try:
        db.delete(db_todo)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Todo 삭제 실패: {str(e)}")

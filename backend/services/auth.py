from datetime import datetime, timedelta
from typing import Optional
import os
from jose import JWTError, jwt
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from models.user import User
from config.database import get_db

# Load secret key from environment variables
SECRET_KEY = os.getenv("SECRET_KEY", "boshi")  # Use "boshi" as default based on your .env
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__ident="2b")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")

def verify_password(plain_password, hashed_password):
    try:
        # First try with pwd_context
        return pwd_context.verify(plain_password, hashed_password)
    except Exception as e:
        print(f"Primary verification failed: {e}")
        try:
            # Fallback to direct bcrypt verification
            import bcrypt
            password_encoded = plain_password.encode('utf-8')
            hash_encoded = hashed_password.encode('utf-8')
            return bcrypt.checkpw(password_encoded, hash_encoded)
        except Exception as e2:
            # Final fallback: handle bcrypt $2y$ format if needed
            print(f"Secondary verification failed: {e2}")
            try:
                import bcrypt
                password_encoded = plain_password.encode('utf-8')
                # Sometimes bcrypt hashes need to be handled differently
                hash_encoded = hashed_password.encode('utf-8')
                # Check if it's $2y$ format and convert to $2b$ if needed
                if hashed_password.startswith('$2y$'):
                    # Replace $2y$ with $2b$ for compatibility
                    converted_hash = hashed_password.replace('$2y$', '$2b$', 1)
                    hash_encoded = converted_hash.encode('utf-8')
                return bcrypt.checkpw(password_encoded, hash_encoded)
            except Exception as e3:
                print(f"Final verification fallback failed: {e3}")
                return False

def get_password_hash(password):
    try:
        return pwd_context.hash(password)
    except Exception:
        # Fallback to direct bcrypt hashing for compatibility
        import bcrypt
        password_encoded = password.encode('utf-8')
        salt = bcrypt.gensalt(rounds=12)
        return bcrypt.hashpw(password_encoded, salt).decode('utf-8')

def authenticate_user(db: Session, username: str, password: str):
    try:
        user = db.query(User).filter(User.username == username).first()
        if not user:
            return False
        if not verify_password(password, user.hashed_password):
            return False
        return user
    except Exception:
        # Log the error but return False to maintain expected behavior
        import traceback
        print(f"Authentication error: {traceback.format_exc()}")
        return False

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        user_role: str = payload.get("role")
        if username is None or user_role is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user
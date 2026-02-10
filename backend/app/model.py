import logging
from transformers import T5ForConditionalGeneration, T5Tokenizer

from .config import MODEL_NAME, MAX_OUTPUT_TOKENS

logger = logging.getLogger(__name__)

_model = None
_tokenizer = None


def get_model_and_tokenizer():
    global _model, _tokenizer
    if _model is None:
        logger.info("Loading model %s ...", MODEL_NAME)
        _tokenizer = T5Tokenizer.from_pretrained(MODEL_NAME)
        _model = T5ForConditionalGeneration.from_pretrained(MODEL_NAME)
        _model.eval()
        logger.info("Model loaded successfully.")
    return _model, _tokenizer


def generate(prompt: str, max_new_tokens: int = MAX_OUTPUT_TOKENS) -> str:
    model, tokenizer = get_model_and_tokenizer()
    inputs = tokenizer(prompt, return_tensors="pt", truncation=True, max_length=512)
    outputs = model.generate(
        **inputs,
        max_new_tokens=max_new_tokens,
        num_beams=2,
        early_stopping=True,
    )
    return tokenizer.decode(outputs[0], skip_special_tokens=True)

import os

LOCAL_MODEL_PATH = './local_bge_model'
MODEL_NAME = 'BAAI/bge-small-en-v1.5'

JD_TEXT = """Senior AI Engineer production embeddings retrieval ranking systems vector databases
hybrid search dense retrieval BM25 Python evaluation frameworks NDCG MRR MAP
offline benchmarks A/B testing recommendation search LLM re-ranking fine-tuning
sentence transformers FAISS Pinecone Weaviate Qdrant Elasticsearch product company
shipped real users scale NLP information retrieval learning to rank open source"""

HARD_REQUIRED_SKILLS = {
    'python', 'embeddings', 'vector database', 'faiss', 'pinecone', 'weaviate', 'qdrant', 
    'elasticsearch', 'sentence transformers', 'retrieval', 'ranking', 'search', 'ndcg', 
    'mrr', 'map', 'evaluation', 'recommendation', 'nlp', 'information retrieval', 
    'hybrid search', 'dense retrieval', 'bm25', 'a/b testing', 'machine learning', 'deep learning'
}
DISQUALIFYING_DOMAINS = {'computer vision', 'speech', 'robotics'}
ENGINEERING_TITLE_KEYWORDS = {'engineer', 'developer', 'architect', 'scientist', 'programmer', 'coder'}
DISQUALIFYING_TITLES = {'marketing', 'sales', 'hr', 'human resources', 'finance', 'operations', 'product manager', 'business development'}
VALID_LOCATIONS = {'pune', 'noida', 'hyderabad', 'mumbai', 'delhi', 'bengaluru', 'bangalore', 'gurgaon', 'gurugram'}
PRODUCTION_SIGNALS = {'deployed', 'shipped', 'real users', 'retrieval', 'ranking', 'recommendation', 'production', 'scale', 'latency', 'throughput'}
RESEARCH_ONLY_SIGNALS = {'research', 'postdoc', 'academic', 'paper', 'publication', 'conference', 'neurips', 'icml', 'thesis'}
CONSULTING_FIRMS = {'tcs', 'infosys', 'wipro', 'accenture', 'cognizant', 'capgemini', 'tata consultancy'}
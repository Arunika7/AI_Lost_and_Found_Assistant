import os
import faiss
import numpy as np
from app.core.config import settings

class FAISSIndexManager:
    """
    Manages FAISS Vector Indices for fast similarity search across lost & found items.
    Maintains separate inner-product indices for text (384-dim) and image (512-dim) embeddings.
    """
    def __init__(self):
        self.index_dir = settings.FAISS_INDEX_DIR
        os.makedirs(self.index_dir, exist_ok=True)
        
        self.dim_text = 384
        self.dim_image = 512
        
        # Mapping item_id to index position or holding IDMap indices
        self.text_indices = {
            "LOST": self._load_or_create_index("text_lost.index", self.dim_text),
            "FOUND": self._load_or_create_index("text_found.index", self.dim_text)
        }
        
        self.image_indices = {
            "LOST": self._load_or_create_index("image_lost.index", self.dim_image),
            "FOUND": self._load_or_create_index("image_found.index", self.dim_image)
        }
        
        # ID mappings: Maps FAISS vector ID to DB item_id
        self.text_id_maps = {"LOST": [], "FOUND": []}
        self.image_id_maps = {"LOST": [], "FOUND": []}

    def _load_or_create_index(self, filename: str, dimension: int):
        filepath = os.path.join(self.index_dir, filename)
        if os.path.exists(filepath):
            try:
                return faiss.read_index(filepath)
            except Exception as e:
                print(f"Error reading FAISS index {filename}, creating new: {e}")
        # IndexFlatIP uses Inner Product (equivalent to Cosine Similarity for normalized vectors)
        return faiss.IndexFlatIP(dimension)

    def save_indices(self):
        """Persist indices to disk."""
        faiss.write_index(self.text_indices["LOST"], os.path.join(self.index_dir, "text_lost.index"))
        faiss.write_index(self.text_indices["FOUND"], os.path.join(self.index_dir, "text_found.index"))
        faiss.write_index(self.image_indices["LOST"], os.path.join(self.index_dir, "image_lost.index"))
        faiss.write_index(self.image_indices["FOUND"], os.path.join(self.index_dir, "image_found.index"))

    def add_text_embedding(self, item_id: int, item_type: str, embedding: np.ndarray):
        """Add text vector to appropriate FAISS index and keep track of DB item_id."""
        vec = np.expand_dims(embedding, axis=0).astype(np.float32)
        self.text_indices[item_type].add(vec)
        self.text_id_maps[item_type].append(item_id)
        self.save_indices()

    def add_image_embedding(self, item_id: int, item_type: str, embedding: np.ndarray):
        """Add image vector to appropriate FAISS index."""
        if embedding is None:
            return
        vec = np.expand_dims(embedding, axis=0).astype(np.float32)
        self.image_indices[item_type].add(vec)
        self.image_id_maps[item_type].append(item_id)
        self.save_indices()

    def search_similar_text(self, item_type: str, query_embedding: np.ndarray, top_k: int = 10):
        """
        Search target index (opposite item_type) for text similarity.
        Returns list of tuples: (item_id, similarity_score)
        """
        target_type = "FOUND" if item_type == "LOST" else "LOST"
        index = self.text_indices[target_type]
        id_map = self.text_id_maps[target_type]
        
        if index.ntotal == 0 or len(id_map) == 0:
            return []

        query = np.expand_dims(query_embedding, axis=0).astype(np.float32)
        k = min(top_k, index.ntotal)
        distances, indices = index.search(query, k)

        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx != -1 and idx < len(id_map):
                results.append((id_map[idx], float(dist)))
        return results

    def search_similar_image(self, item_type: str, query_embedding: np.ndarray, top_k: int = 10):
        """Search target index (opposite item_type) for image visual similarity."""
        if query_embedding is None:
            return []

        target_type = "FOUND" if item_type == "LOST" else "LOST"
        index = self.image_indices[target_type]
        id_map = self.image_id_maps[target_type]

        if index.ntotal == 0 or len(id_map) == 0:
            return []

        query = np.expand_dims(query_embedding, axis=0).astype(np.float32)
        k = min(top_k, index.ntotal)
        distances, indices = index.search(query, k)

        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx != -1 and idx < len(id_map):
                results.append((id_map[idx], float(dist)))
        return results

# Global FAISS singleton instance
faiss_manager = FAISSIndexManager()

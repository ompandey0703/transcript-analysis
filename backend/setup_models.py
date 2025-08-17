import os
import torch
from transformers import (
    AutoModelForSequenceClassification, 
    AutoTokenizer,
    pipeline,
    AutoConfig
)
from optimum.onnxruntime import ORTModelForSequenceClassification
from pathlib import Path

MODEL_CONFIGS = {
    'emotion': {
        'model_name': 'SamLowe/roberta-base-go_emotions',  # This model works better with ONNX
        'path': 'app/langgraph/nodes/onnx_model_goemotions'
    },
    'sentiment_roberta': {
        'model_name': 'finiteautomata/bertweet-base-sentiment-analysis',
        'path': 'app/langgraph/nodes/onnx_model'
    },
    'sentiment_distilbert': {
        'model_name': 'distilbert-base-uncased-finetuned-sst-2-english',
        'path': 'app/langgraph/nodes/onnx_model_distilbert'
    },
    'topic': {
        'model_name': 'sentence-transformers/all-MiniLM-L6-v2',
        'path': 'app/langgraph/nodes/onnx_model_topic',
        'output_name': 'bert_topic_model.onnx'  # specific name required by run_topic.py
    }
}

def create_directory_if_not_exists(path):
    Path(path).mkdir(parents=True, exist_ok=True)

def convert_and_save_model(model_type):
    config = MODEL_CONFIGS[model_type]
    model_name = config['model_name']
    save_path = config['path']
    
    print(f"\nProcessing {model_type} model: {model_name}")
    
    # Create directory
    create_directory_if_not_exists(save_path)
    
    # Load model and tokenizer
    print(f"Loading {model_type} model...")
    model = AutoModelForSequenceClassification.from_pretrained(model_name)
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    
    # Save tokenizer
    print("Saving tokenizer...")
    tokenizer.save_pretrained(save_path)
    
    # Convert and save ONNX model
    print("Converting to ONNX format...")
    try:
        # Try the newer API first
        ort_model = ORTModelForSequenceClassification.from_pretrained(
            model_name,
            export=True
        )
    except TypeError:
        # Fallback to older API
        ort_model = ORTModelForSequenceClassification.from_pretrained(
            model_name,
            from_transformers=True
        )
    
    # Save the ONNX model
    print(f"Saving ONNX model to {save_path}...")
    ort_model.save_pretrained(save_path)
    
    # Handle special output filename for topic model
    if model_type == 'topic' and 'output_name' in config:
        old_path = os.path.join(save_path, "model.onnx")
        new_path = os.path.join(save_path, config['output_name'])
        if os.path.exists(old_path):
            os.rename(old_path, new_path)
            print(f"Renamed model.onnx to {config['output_name']}")
    
    print(f"Successfully processed {model_type} model!")

def main():
    print("Starting model setup process...")
    
    # Check CUDA availability
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Using device: {device}")
    
    # Process each model
    for model_type in MODEL_CONFIGS.keys():
        try:
            convert_and_save_model(model_type)
        except Exception as e:
            print(f"Error processing {model_type} model: {str(e)}")
    
    print("\nModel setup complete!")
    print("You can find the ONNX models in their respective directories under 'models/'")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Test script for emotion detection functionality
"""

import pandas as pd
import sys
import os

# Add the app directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.langgraph.nodes.run_emotion import run_emotion

def test_emotion_detection():
    """Test emotion detection with sample data"""
    
    # Create sample data
    sample_data = {
        "transcript": [
            "I am so happy with this service! It's absolutely wonderful!",
            "This is terrible. I hate everything about this experience.",
            "I'm feeling quite sad about this situation.",
            "I am very angry and frustrated with the poor customer service.",
            "This was okay, nothing special.",
            "I love this product so much! Amazing quality!",
            "I'm really scared about what might happen next.",
            "What a surprising turn of events! I didn't expect this.",
        ]
    }
    
    df = pd.DataFrame(sample_data)
    
    print("Original DataFrame:")
    print(df)
    print("\n" + "="*50 + "\n")
    
    # Test with simple rule-based model
    print("Testing with simple rule-based emotion detection...")
    result_df = run_emotion(
        df=df,
        transcript_col="transcript",
        method="simple",
        model="simple",
        batch_size=16,
        max_tokens=512
    )
    
    print("Results:")
    for idx, row in result_df.iterrows():
        print(f"Text: {row['transcript'][:50]}...")
        print(f"Emotion: {row['Emotion']}")
        print("-" * 30)
    
    # Print emotion distribution
    emotion_counts = result_df['Emotion'].value_counts()
    print(f"\nEmotion Distribution:")
    for emotion, count in emotion_counts.items():
        print(f"{emotion}: {count}")

if __name__ == "__main__":
    test_emotion_detection()

import pandas as pd
import sqlite3
import numpy as np

df = pd.read_csv("./dataset/dataset.csv").sample(frac=0.3)


def is_not_trash(text):
    if not isinstance(text, str) or len(text) == 0:
        return False

    alnum_count = sum(1 for char in text if char.isalnum())
    ratio = alnum_count / len(text)

    return ratio > 0.4

if __name__ == "__main__":
    df = df[df["review_text"].str.len() > 50]
    df = df[df["review_text"].str.len() < 3000]
    df = df[df['review_text'].apply(is_not_trash)]
    df["app_name"] = df["app_name"].replace("", np.nan)
    df["review_text"] = df["review_text"].replace("", np.nan)
    df = df.dropna()

    connection = sqlite3.connect('../src/db/dev.db')

    df.to_sql('reviews',connection, if_exists='append', index = False)
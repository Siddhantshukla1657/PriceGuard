"""
PriceGuard — Walk-Forward Backtester
Validates forecast accuracy against a naive baseline (Next Month = Current Month).
Reports MAPE and Directional Accuracy for both PriceGuard and the naive baseline.
"""
import numpy as np
import pandas as pd
from typing import Dict, List, Tuple
from ..data_pipeline.feature_engineering import build_feature_frame, get_feature_names
from .regime import classify_regimes

try:
    import lightgbm as lgb
    HAS_LGB = True
except ImportError:
    HAS_LGB = False

from sklearn.ensemble import GradientBoostingRegressor


def naive_forecast(prices: pd.Series, t: int) -> float:
    """Naive baseline: next period = current period."""
    return float(prices.iloc[t])


def compute_mape(actuals: List[float], predictions: List[float]) -> float:
    """Mean Absolute Percentage Error."""
    if not actuals:
        return float("nan")
    errors = [abs((a - p) / a) for a, p in zip(actuals, predictions) if a != 0]
    return float(np.mean(errors) * 100) if errors else float("nan")


def compute_directional_accuracy(actuals: List[float], predictions: List[float], prev_actuals: List[float]) -> float:
    """% of periods where direction (up/down) prediction was correct."""
    correct = 0
    total = 0
    for prev, actual, pred in zip(prev_actuals, actuals, predictions):
        actual_dir = actual > prev
        pred_dir = pred > prev
        if actual_dir == pred_dir:
            correct += 1
        total += 1
    return float(correct / total * 100) if total > 0 else float("nan")


def run_walk_forward_backtest(
    prices: pd.Series,
    crude_oil: pd.Series,
    usd_index: pd.Series,
    china_production: pd.Series = None,
    min_train_periods: int = 18,
) -> Dict:
    """
    Walk-forward expanding-window backtest.
    Precomputes feature frame once and trains fast 1-step ahead models for each period t.
    """
    regimes = classify_regimes(prices)
    n = len(prices)

    features_df = build_feature_frame(prices, crude_oil, usd_index, china_production)
    features_df["price"] = prices.reindex(features_df.index)
    features_df["target_next_price"] = features_df["price"].shift(-1)
    feat_cols = [c for c in get_feature_names() if c in features_df.columns]

    pg_actuals, pg_predictions, naive_predictions, prev_prices = [], [], [], []
    series_records = []

    for t in range(min_train_periods, n):
        actual_price = float(prices.iloc[t])
        actual_date = prices.index[t]
        prev_price = float(prices.iloc[t - 1])

        # Naive forecast
        naive_pred = naive_forecast(prices, t - 1)

        # Train on history up to t-1 to predict price at t
        df_train = features_df.iloc[:t].dropna(subset=feat_cols + ["target_next_price"])
        test_row = features_df.iloc[t - 1:t][feat_cols]

        pg_pred = naive_pred
        if len(df_train) >= 10 and not test_row.isna().any().any():
            try:
                regime_t = str(regimes.iloc[t - 1])
                if HAS_LGB:
                    model = lgb.LGBMRegressor(
                        objective="quantile",
                        alpha=0.50,
                        n_estimators=35,
                        learning_rate=0.05,
                        max_depth=3,
                        num_leaves=8,
                        min_child_samples=3,
                        verbose=-1,
                        random_state=42,
                    )
                else:
                    model = GradientBoostingRegressor(
                        loss="quantile",
                        alpha=0.50,
                        n_estimators=35,
                        learning_rate=0.05,
                        max_depth=3,
                        min_samples_leaf=2,
                        random_state=42,
                    )
                model.fit(df_train[feat_cols], df_train["target_next_price"])
                pg_pred = float(model.predict(test_row)[0])
            except Exception:
                pg_pred = naive_pred

        pg_abs_err = abs(actual_price - pg_pred)
        naive_abs_err = abs(actual_price - naive_pred)
        pg_dir_correct = (pg_pred > prev_price) == (actual_price > prev_price)
        naive_dir_correct = (naive_pred > prev_price) == (actual_price > prev_price)

        pg_actuals.append(actual_price)
        pg_predictions.append(pg_pred)
        naive_predictions.append(naive_pred)
        prev_prices.append(prev_price)

        series_records.append({
            "period": actual_date.strftime("%Y-%m"),
            "actual": round(actual_price, 1),
            "pg_forecast": round(pg_pred, 1),
            "naive_forecast": round(naive_pred, 1),
            "pg_abs_error": round(pg_abs_err, 1),
            "naive_abs_error": round(naive_abs_err, 1),
            "pg_direction_correct": pg_dir_correct,
            "naive_direction_correct": naive_dir_correct,
            "regime": str(regimes.iloc[t - 1]),
        })

    pg_mape = compute_mape(pg_actuals, pg_predictions)
    naive_mape = compute_mape(pg_actuals, naive_predictions)
    pg_dir = compute_directional_accuracy(pg_actuals, pg_predictions, prev_prices)
    naive_dir = compute_directional_accuracy(pg_actuals, naive_predictions, prev_prices)

    backtest_start = prices.index[min_train_periods].strftime("%Y-%m") if min_train_periods < len(prices) else "N/A"
    backtest_end = prices.index[-1].strftime("%Y-%m")

    return {
        "pg_mape": round(pg_mape, 2),
        "naive_mape": round(naive_mape, 2),
        "pg_directional_accuracy": round(pg_dir, 1),
        "naive_directional_accuracy": round(naive_dir, 1),
        "backtest_periods": len(series_records),
        "backtest_start": backtest_start,
        "backtest_end": backtest_end,
        "series": series_records,
    }

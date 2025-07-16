import nltk
from nltk.translate.bleu_score import sentence_bleu, SmoothingFunction
from rouge_score import rouge_scorer
import numpy as np
from typing import List, Dict, Union, Optional
from dataclasses import dataclass

@dataclass
class EvaluationResult:
    """Class to store evaluation results."""
    metric_name: str
    score: float
    details: Optional[Dict] = None

class LLMEvaluator:
    """A class to evaluate Large Language Model outputs using various metrics."""

    def __init__(self):
        """Initialize the evaluator with necessary NLTK downloads."""
        try:
            nltk.data.find('tokenizers/punkt')
        except LookupError:
            nltk.download('punkt')

    def bleu_score(
        self,
        reference: Union[str, List[str]],
        hypothesis: str,
        weights: List[float] = [0.25, 0.25, 0.25, 0.25],
        smoothing: bool = True
    ) -> EvaluationResult:
        """
        Calculate BLEU score for a hypothesis against reference(s).
        
        Args:
            reference: Reference text(s) (single string or list of strings)
            hypothesis: Generated text
            weights: Weights for n-grams (default: equal weights for 1-4 grams)
            smoothing: Whether to apply smoothing (default: True)
        
        Returns:
            EvaluationResult with BLEU score and details
        """
        if isinstance(reference, str):
            reference = [reference]
        
        ref_tokens = [nltk.word_tokenize(ref.lower()) for ref in reference]
        hyp_tokens = nltk.word_tokenize(hypothesis.lower())
        
        smoother = SmoothingFunction().method1 if smoothing else None
        score = sentence_bleu(ref_tokens, hyp_tokens, weights=weights, smoothing_function=smoother)
        
        return EvaluationResult(
            metric_name="BLEU",
            score=score,
            details={"n_gram_weights": weights}
        )

    def rouge_score(
        self,
        reference: str,
        hypothesis: str,
        metrics: List[str] = ["rouge1", "rouge2", "rougeL"]
    ) -> List[EvaluationResult]:
        """
        Calculate ROUGE scores for a hypothesis against a reference.
        
        Args:
            reference: Reference text
            hypothesis: Generated text
            metrics: List of ROUGE metrics to compute (default: ["rouge1", "rouge2", "rougeL"])
        
        Returns:
            List of EvaluationResult objects for each ROUGE metric
        """
        scorer = rouge_scorer.RougeScorer(metrics, use_stemmer=True)
        scores = scorer.score(reference, hypothesis)
        
        results = []
        for metric in metrics:
            results.append(EvaluationResult(
                metric_name=metric,
                score=scores[metric].fmeasure,
                details={
                    "precision": scores[metric].precision,
                    "recall": scores[metric].recall
                }
            ))
        return results

    def accuracy(
        self,
        predictions: List[str],
        ground_truth: List[str],
        exact_match: bool = True
    ) -> EvaluationResult:
        """
        Calculate accuracy of predictions against ground truth.
        
        Args:
            predictions: List of predicted texts
            ground_truth: List of ground truth texts
            exact_match: Whether to use exact matching (default: True)
        
        Returns:
            EvaluationResult with accuracy score
        """
        if len(predictions) != len(ground_truth):
            raise ValueError("Predictions and ground truth must have same length")
        
        if exact_match:
            correct = sum(1 for pred, gt in zip(predictions, ground_truth) if pred.strip().lower() == gt.strip().lower())
        else:
            correct = sum(1 for pred, gt in zip(predictions, ground_truth) 
                         if set(nltk.word_tokenize(pred.lower())) & set(nltk.word_tokenize(gt.lower())))
        
        accuracy_score = correct / len(predictions)
        
        return EvaluationResult(
            metric_name="Accuracy",
            score=accuracy_score,
            details={"correct": correct, "total": len(predictions)}
        )

    def evaluate_batch(
        self,
        references: List[str],
        hypotheses: List[str],
        metrics: List[str] = ["bleu", "rouge", "accuracy"],
        **kwargs
    ) -> Dict[str, List[EvaluationResult]]:
        """
        Evaluate multiple hypotheses against references using specified metrics.
        
        Args:
            references: List of reference texts
            hypotheses: List of generated texts
            metrics: List of metrics to compute (default: ["bleu", "rouge", "accuracy"])
            **kwargs: Additional arguments for specific metrics
        
        Returns:
            Dictionary mapping metric names to lists of EvaluationResult objects
        """
        if len(references) != len(hypotheses):
            raise ValueError("References and hypotheses must have same length")
        
        results = {metric: [] for metric in metrics}
        
        for ref, hyp in zip(references, hypotheses):
            for metric in metrics:
                if metric.lower() == "bleu":
                    results["bleu"].append(self.bleu_score(ref, hyp, **kwargs.get("bleu", {})))
                elif metric.lower() == "rouge":
                    results["rouge"].extend(self.rouge_score(ref, hyp, **kwargs.get("rouge", {})))
                elif metric.lower() == "accuracy":
                    results["accuracy"].append(self.accuracy([hyp], [ref], **kwargs.get("accuracy", {})))
        
        return results
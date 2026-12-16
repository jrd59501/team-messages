import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from "obscenity";

const matcher = new RegExpMatcher({
  ...englishDataset.build(),
  ...englishRecommendedTransformers,
});

export function hasBadWords(text: string) {
  // "f u c k" -> "fuck" so spaced-out words get caught too
  const squished = text.replace(/\b(?:\w\s){2,}\w\b/g, (match) => match.replace(/\s/g, ""));
  return matcher.hasMatch(text) || matcher.hasMatch(squished);
}

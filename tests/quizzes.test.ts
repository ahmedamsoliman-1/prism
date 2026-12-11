import { describe, expect, it } from "vitest";
import { liveExhibits } from "@/lib/exhibits";
import { quizzes } from "@/lib/quizzes";

describe("exit quizzes", () => {
  it("gives every live exhibit one question", () => {
    for (const exhibit of liveExhibits) {
      expect(quizzes[exhibit.slug], exhibit.slug).toBeDefined();
    }
  });

  it("has a valid answer index and a real explanation", () => {
    for (const [slug, quiz] of Object.entries(quizzes)) {
      expect(quiz.question.endsWith("?"), slug).toBe(true);
      expect(quiz.options.length).toBeGreaterThanOrEqual(3);
      expect(quiz.options.length).toBeLessThanOrEqual(4);
      expect(quiz.answer).toBeGreaterThanOrEqual(0);
      expect(quiz.answer).toBeLessThan(quiz.options.length);
      expect(quiz.explanation.length).toBeGreaterThan(40);
      expect(new Set(quiz.options).size).toBe(quiz.options.length);
    }
  });
});

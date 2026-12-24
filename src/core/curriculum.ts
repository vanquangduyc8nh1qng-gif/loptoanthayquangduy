import type { Curriculum, Semester } from './types';

export const topicsOf = (c: Curriculum, semester: Semester) => c.topics.filter((t) => t.semester === semester);
export const findTopic = (c: Curriculum, topicId: string) => c.topics.find((t) => t.topicId === topicId);
export function findLesson(c: Curriculum, lessonId: string) {
  for (const topic of c.topics) {
    const lesson = topic.lessons.find((l) => l.lessonId === lessonId);
    if (lesson) return { topic, lesson };
  }
  return undefined;
}

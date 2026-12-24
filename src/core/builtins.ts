import curriculumJson from '../data/curriculum/toan4-kntt.json';
import questionsJson from '../data/questions/toan4-mau.json';
import b25Json from '../data/questions/toan4-b25-24cau.json';
import fullGrade4Json from '../data/questions/toan4-ngan-hang-day-du.json';
import expandedGrade4Json from '../data/questions/toan4-mo-rong-20-cau.json';
import { convertLessonFile, loadBank, type LessonFile } from './bank';
import type { Curriculum, Program, Question } from './types';

export const builtinProgram: Program = { ...(curriculumJson as Curriculum), builtin: true, subject: 'Toán' };
export const builtinPrograms = [builtinProgram];
export const { questions: builtinQuestions, errors } = loadBank([
  { name: 'toan4-mau.json', questions: questionsJson as Question[] },
  { name: 'toan4-b25-24cau.json', questions: convertLessonFile(b25Json as LessonFile, builtinProgram) },
  { name: 'toan4-ngan-hang-day-du.json', questions: fullGrade4Json as Question[] },
  { name: 'toan4-mo-rong-20-cau.json', questions: expandedGrade4Json as Question[] },
], builtinProgram);

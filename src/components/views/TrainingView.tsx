import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Save, Search } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { TRAINING_LESSONS } from '../../data/trainingLessons';
import { LibraryDiagram } from '../diagrams/LibraryDiagrams';

export const TrainingView: React.FC = () => {
  const { trainingMap, trainingStats, saveTrainingProgress, isSaving } = useLibrary();
  const [activeLessonId, setActiveLessonId] = useState<string>(TRAINING_LESSONS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TRAINING_LESSONS;
    return TRAINING_LESSONS.filter(
      (l) =>
        l.titleSi.toLowerCase().includes(q) ||
        l.titleEn.toLowerCase().includes(q) ||
        l.number.includes(q)
    );
  }, [searchQuery]);

  const activeLesson =
    TRAINING_LESSONS.find((l) => l.id === activeLessonId) || TRAINING_LESSONS[0];
  const currentRecord = trainingMap[activeLesson.id];
  const currentNote =
    draftNotes[activeLesson.id] !== undefined
      ? draftNotes[activeLesson.id]
      : currentRecord?.notes ?? '';

  const handleGradeQuiz = async () => {
    let correct = 0;
    for (const q of activeLesson.quiz) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    setQuizSubmitted((prev) => ({ ...prev, [activeLesson.id]: true }));

    await saveTrainingProgress({
      lessonId: activeLesson.id,
      completed: correct === activeLesson.quiz.length || Boolean(currentRecord?.completed),
      quizScore: correct,
      quizTotal: activeLesson.quiz.length,
      practicalDone: Boolean(currentRecord?.practicalDone),
      notes: currentNote,
    });
  };

  const handleToggleComplete = async (completed: boolean) => {
    await saveTrainingProgress({
      lessonId: activeLesson.id,
      completed,
      quizScore: currentRecord?.quizScore ?? 0,
      quizTotal: activeLesson.quiz.length,
      practicalDone: Boolean(currentRecord?.practicalDone),
      notes: currentNote,
    });
  };

  const handleTogglePractical = async (practicalDone: boolean) => {
    await saveTrainingProgress({
      lessonId: activeLesson.id,
      completed: Boolean(currentRecord?.completed),
      quizScore: currentRecord?.quizScore ?? 0,
      quizTotal: activeLesson.quiz.length,
      practicalDone,
      notes: currentNote,
    });
  };

  const handleSaveNotes = async () => {
    await saveTrainingProgress({
      lessonId: activeLesson.id,
      completed: Boolean(currentRecord?.completed),
      quizScore: currentRecord?.quizScore ?? 0,
      quizTotal: activeLesson.quiz.length,
      practicalDone: Boolean(currentRecord?.practicalDone),
      notes: currentNote,
    });
  };

  const isSubmitted = Boolean(quizSubmitted[activeLesson.id]);

  return (
    <div className="space-y-6">
      {/* Header + Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              පුස්තකාලයාධිපති පුහුණු පාඨමාලාව (12-Lesson Training Course)
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              පූර්ව දැනුමක් නොමැති පුස්තකාලයාධිපතිවරයෙකුට වුවද පියවරෙන් පියවර අතින් ක්‍රියාත්මක වන කාඩ්පත් ක්‍රමය ප්‍රගුණ කළ හැකි සම්පූර්ණ පාඨමාලාව.
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-slate-500">පුහුණු ප්‍රගතිය</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0F5132]">
              {trainingStats.completedCount}/{trainingStats.totalCount} ({trainingStats.percent}%)
            </div>
          </div>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-4">
          <div
            className="h-full bg-[#0F5132] rounded-full transition-all duration-300"
            style={{ width: `${trainingStats.percent}%` }}
          />
        </div>
      </div>

      {/* Two-Column Course Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Lesson List */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-3.5 border-b border-slate-200">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="පාඩම සොයන්න..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
            </div>
          </div>
          <div className="divide-y divide-slate-100 max-h-[720px] overflow-y-auto">
            {filteredLessons.map((lesson) => {
              const rec = trainingMap[lesson.id];
              const isSelected = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
                    isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  {rec?.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-mono text-slate-500">
                      පාඩම {lesson.number} · මිනිත්තු {lesson.durationMin}
                      {rec?.quizTotal ? ` · ලකුණු ${rec.quizScore}/${rec.quizTotal}` : ''}
                    </div>
                    <div
                      className={`text-sm mt-0.5 leading-snug ${
                        isSelected ? 'font-semibold text-[#0F5132]' : 'font-medium text-slate-900'
                      }`}
                    >
                      {lesson.titleSi}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Lesson Content + Assessment */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="text-xs font-mono text-slate-500">
                පාඩම {activeLesson.number} · {activeLesson.titleEn} · මිනිත්තු {activeLesson.durationMin}
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{activeLesson.titleSi}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                <strong>පාඩමේ අරමුණ:</strong> {activeLesson.objectiveSi}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleToggleComplete(!currentRecord?.completed)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                currentRecord?.completed
                  ? 'bg-[#0F5132] text-white border-[#0F5132]'
                  : 'bg-white text-slate-800 border-slate-300 hover:border-[#0F5132]'
              }`}
            >
              {currentRecord?.completed ? 'සම්පූර්ණ කර ඇත ✓' : 'සම්පූර්ණ ලෙස සලකුණු කරන්න'}
            </button>
          </div>

          {/* Interactive SVG Diagram if defined for lesson */}
          {activeLesson.diagramId && <LibraryDiagram diagramId={activeLesson.diagramId} />}

          {/* Core Registers Table (Lesson 02) */}
          {activeLesson.registersTable && (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <th className="text-left font-semibold px-3.5 py-2.5">ලේඛනය (Register)</th>
                    <th className="text-left font-semibold px-3.5 py-2.5">අරමුණ</th>
                    <th className="text-left font-semibold px-3.5 py-2.5">ඇතුළත් කළ යුතු දත්ත</th>
                    <th className="text-left font-semibold px-3.5 py-2.5">භාවිත අවස්ථාව</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeLesson.registersTable.map((reg) => (
                    <tr key={reg.nameEn} className="align-top">
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        <div>{reg.nameSi}</div>
                        <div className="text-xs font-mono font-normal text-slate-500">{reg.nameEn}</div>
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700">{reg.purposeSi}</td>
                      <td className="px-3.5 py-2.5 text-slate-600">{reg.fieldsSi}</td>
                      <td className="px-3.5 py-2.5 text-slate-600">{reg.whenUsedSi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Lesson Sections */}
          <div className="space-y-6">
            {activeLesson.sections.map((sec, idx) => (
              <div key={idx} className="space-y-2.5">
                <h3 className="text-base font-semibold text-slate-900">{sec.headingSi}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{sec.bodySi}</p>
                {sec.points && (
                  <ul className="space-y-2 pt-1">
                    {sec.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                        <span className="font-mono text-xs text-[#0F5132] font-semibold mt-1">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {sec.exampleBox && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mt-3">
                    <div className="text-xs font-semibold text-[#0F5132] mb-2">
                      {sec.exampleBox.titleSi}
                    </div>
                    <div className="space-y-1 font-mono text-xs text-slate-800">
                      {sec.exampleBox.lines.map((ln, lIdx) => (
                        <div key={lIdx}>{ln}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Practical Activity + Librarian Notes */}
          <div className="pt-5 border-t border-slate-200 space-y-3">
            <h3 className="text-base font-semibold text-slate-900">
              ප්‍රායෝගික ක්‍රියාකාරකම (Practical Activity)
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {activeLesson.practicalActivitySi}
            </p>
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(currentRecord?.practicalDone)}
                onChange={(e) => void handleTogglePractical(e.target.checked)}
                className="w-4 h-4 accent-[#0F5132] rounded"
              />
              <span>මෙම ප්‍රායෝගික ක්‍රියාකාරකම සම්පූර්ණ කර ඇත</span>
            </label>

            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                පුස්තකාලයාධිපතිගේ සටහන් (Saved to Database)
              </label>
              <textarea
                rows={3}
                value={currentNote}
                onChange={(e) =>
                  setDraftNotes((prev) => ({ ...prev, [activeLesson.id]: e.target.value }))
                }
                placeholder="මෙම පාඩමට අදාළව ඔබේ පාසල් පුස්තකාලයේ නිරීක්ෂණ මෙහි සටහන් කරන්න..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F5132]"
              />
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveNotes()}
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                සටහන සුරකින්න
              </button>
            </div>
          </div>

          {/* End-of-Lesson Assessment (Section 19) */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  පාඩම අවසාන ඇගයීම (Lesson Assessment)
                </h3>
                <p className="text-xs text-slate-500">
                  නිවැරදි පිළිතුරු තෝරා "පිළිතුරු පරීක්ෂා කර සුරකින්න" ක්ලික් කරන්න.
                </p>
              </div>
              {currentRecord?.quizTotal ? (
                <div className="text-xs font-mono font-semibold text-[#0F5132]">
                  අවසන් ලකුණු: {currentRecord.quizScore} / {currentRecord.quizTotal}
                </div>
              ) : null}
            </div>

            <div className="space-y-4">
              {activeLesson.quiz.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="text-xs text-slate-500 mb-1">
                      ප්‍රශ්නය 0{qIdx + 1} · {q.type === 'true_false' ? 'සත්‍ය / අසත්‍ය' : q.type === 'scenario' ? 'ප්‍රායෝගික අවස්ථාව' : 'බහුවරණ'}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mb-3">
                      {q.questionSi}
                    </div>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const checked = chosen === optIdx;
                        let borderCls = 'border-slate-200 hover:bg-slate-50';
                        if (isSubmitted && optIdx === q.correctIndex) {
                          borderCls = 'border-emerald-500 bg-emerald-50/70';
                        } else if (isSubmitted && checked && !isCorrect) {
                          borderCls = 'border-red-400 bg-red-50/70';
                        } else if (checked) {
                          borderCls = 'border-[#0F5132] bg-emerald-50/40';
                        }
                        return (
                          <label
                            key={optIdx}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${borderCls}`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={checked}
                              onChange={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className="mt-1 accent-[#0F5132]"
                            />
                            <span className="text-slate-800">{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                    {isSubmitted && (
                      <div
                        className={`mt-3 text-xs p-2.5 rounded-md ${
                          isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                        }`}
                      >
                        <strong>{isCorrect ? 'නිවැරදියි:' : 'පැහැදිලි කිරීම:'}</strong> {q.explanationSi}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleGradeQuiz()}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] transition-colors whitespace-nowrap shrink-0"
              >
                පිළිතුරු පරීක්ෂා කර ප්‍රගතිය සුරකින්න
              </button>
              <div className="flex items-center gap-2">
                {TRAINING_LESSONS.findIndex((l) => l.id === activeLesson.id) > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const i = TRAINING_LESSONS.findIndex((l) => l.id === activeLesson.id);
                      setActiveLessonId(TRAINING_LESSONS[i - 1].id);
                    }}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    ← පෙර පාඩම
                  </button>
                )}
                {TRAINING_LESSONS.findIndex((l) => l.id === activeLesson.id) <
                  TRAINING_LESSONS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const i = TRAINING_LESSONS.findIndex((l) => l.id === activeLesson.id);
                      setActiveLessonId(TRAINING_LESSONS[i + 1].id);
                    }}
                    className="px-3.5 py-2 text-xs font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    ඊළඟ පාඩම →
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};

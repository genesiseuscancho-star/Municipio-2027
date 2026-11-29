import { CheckCircle2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { castPollVote, getOrCreateVoterToken } from '../services/firestoreService';
import type { PollItem, PollVote } from '../types/municipio';

interface PollsSectionProps {
  polls: PollItem[];
  votes: PollVote[];
  isFirestorePolls: boolean;
}

export function PollsSection({ polls, votes, isFirestorePolls }: PollsSectionProps) {
  const voterToken = useMemo(() => getOrCreateVoterToken(), []);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [demoLocalVotes, setDemoLocalVotes] = useState<Record<string, number>>({});
  const [submittingPollId, setSubmittingPollId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleVote = async (poll: PollItem) => {
    setErrorMsg('');
    const chosenIndex = selectedOptions[poll.id];
    if (chosenIndex === undefined) return;

    if (!isFirestorePolls || poll.id.startsWith('demo_')) {
      setDemoLocalVotes((prev) => ({ ...prev, [poll.id]: chosenIndex }));
      return;
    }

    setSubmittingPollId(poll.id);
    try {
      await castPollVote(poll.id, chosenIndex, voterToken);
    } catch {
      setErrorMsg('No se pudo registrar tu voto. Es posible que ya hayas votado en esta encuesta.');
    } finally {
      setSubmittingPollId(null);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-700 mb-1.5">
          Voz estudiantil
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Encuestas estudiantiles
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Participa eligiendo tu opción preferida en los temas escolares y revisa los resultados y el total de participantes en tiempo real.
        </p>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm">
          {errorMsg}
        </div>
      )}

      {polls.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <p className="text-sm text-slate-600">
            No hay encuestas activas en este momento.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {polls.map((poll) => {
            const pollVotes = votes.filter((v) => v.pollId === poll.id);
            const userVoteRecord = pollVotes.find((v) => v.voterToken === voterToken);
            const localDemoIdx = demoLocalVotes[poll.id];
            const hasVoted = Boolean(userVoteRecord) || localDemoIdx !== undefined;

            const counts = poll.options.map((_, idx) => {
              const dbCount = pollVotes.filter((v) => v.optionIndex === idx).length;
              const extraDemo = localDemoIdx === idx ? 1 : 0;
              return dbCount + extraDemo;
            });
            const totalParticipants = counts.reduce((acc, n) => acc + n, 0);

            return (
              <article
                key={poll.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-xs"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span>{poll.isActive ? 'Encuesta abierta' : 'Encuesta cerrada'}</span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-700 font-medium">
                      <Users className="w-3.5 h-3.5 text-red-700" />
                      {totalParticipants} {totalParticipants === 1 ? 'participante' : 'participantes'}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                      {poll.question}
                    </h2>
                    {poll.description && (
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {poll.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 pt-2">
                    {poll.options.map((option, idx) => {
                      const count = counts[idx] || 0;
                      const pct =
                        totalParticipants > 0 ? Math.round((count / totalParticipants) * 100) : 0;
                      const isSelected = selectedOptions[poll.id] === idx;
                      const isUserChoice =
                        userVoteRecord?.optionIndex === idx || localDemoIdx === idx;
                      const showResults = poll.resultsPublished || hasVoted || !poll.isActive;

                      return (
                        <div key={`${poll.id}-opt-${idx}`} className="space-y-1.5">
                          <button
                            type="button"
                            disabled={!poll.isActive || hasVoted}
                            onClick={() =>
                              setSelectedOptions((prev) => ({ ...prev, [poll.id]: idx }))
                            }
                            className={`w-full text-left rounded-xl border px-4 py-3 transition-colors flex items-center justify-between gap-3 ${
                              isUserChoice
                                ? 'border-red-700 bg-red-50/70 text-slate-900'
                                : isSelected
                                ? 'border-red-700 bg-red-50/40 text-slate-900'
                                : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 text-slate-800'
                            } ${!poll.isActive || hasVoted ? 'cursor-default' : 'cursor-pointer'}`}
                          >
                            <span className="text-sm font-medium flex items-center gap-2.5">
                              {!hasVoted && poll.isActive && (
                                <span
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                    isSelected ? 'border-red-700' : 'border-slate-400'
                                  }`}
                                >
                                  {isSelected && (
                                    <span className="w-2 h-2 rounded-full bg-red-700" />
                                  )}
                                </span>
                              )}
                              {isUserChoice && (
                                <CheckCircle2 className="w-4 h-4 text-red-700 shrink-0" />
                              )}
                              <span>{option}</span>
                            </span>

                            {showResults && (
                              <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums shrink-0">
                                {pct}% ({count})
                              </span>
                            )}
                          </button>

                          {showResults && (
                            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isUserChoice ? 'bg-red-700' : 'bg-slate-500'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-4">
                  {hasVoted ? (
                    <p className="text-xs font-medium text-emerald-700">
                      Tu voto ha sido registrado. ¡Gracias por participar!
                    </p>
                  ) : poll.isActive ? (
                    <button
                      type="button"
                      disabled={
                        selectedOptions[poll.id] === undefined || submittingPollId === poll.id
                      }
                      onClick={() => handleVote(poll)}
                      className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {submittingPollId === poll.id ? 'Registrando...' : 'Enviar mi voto'}
                    </button>
                  ) : (
                    <p className="text-xs text-slate-500">Votación finalizada</p>
                  )}

                  {!poll.resultsPublished && (
                    <span className="text-xs text-slate-400">
                      Resultados reservados al cierre
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

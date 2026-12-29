import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Sparkles,
  Check,
  ChefHat,
  Languages,
  Sprout,
  Music,
  Swords,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { CookingSection } from "@/components/cooking3d/CookingSection";
import { FarmGame } from "@/components/farm3d/FarmGame";
import { ThodaGame } from "@/components/archery3d/ThodaGame";
import { GuideTip } from "@/components/GuideTip";
import { LanguageStreet } from "@/components/language3d/LanguageStreet";
import { LibraryGame } from "@/components/library3d/LibraryGame";
import { FightGame } from "@/components/fighting3d/FightGame";
import { Button } from "@/components/ui/button";
import { SayItButton } from "@/components/SayItButton";
import { TranslateLesson } from "@/components/TranslateLesson";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ListenButton,
  SpeakIconButton,
  useBulbul,
  type BulbulState,
} from "@/components/ListenButton";
import { phrasebookFor, type PhraseGroup } from "@/data/phrasebooks";
import { NARRATION_LANGUAGE, phrasebookLanguage } from "@/lib/bulbul";
import type { Lesson, Place } from "@/data/places";
import { SKILL_KEYS, type SkillKey } from "@/lib/progress";
import { prismPick } from "@/lib/prism";
import { GUIDE_TIPS } from "@/lib/guide-tips";
import { readingLesson } from "@/lib/reading";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const SKILL_META: Record<SkillKey, { label: string; icon: LucideIcon; pointsLabel: string }> = {
  cooking: { label: "Cooking", icon: ChefHat, pointsLabel: "How it's made" },
  language: { label: "Language", icon: Languages, pointsLabel: "Say it out loud" },
  farming: { label: "Farming", icon: Sprout, pointsLabel: "How it's grown" },
  dance: { label: "Dance", icon: Music, pointsLabel: "Try the moves" },
  fighting: { label: "Fighting", icon: Swords, pointsLabel: "First training steps" },
  reading: { label: "Reading", icon: BookOpen, pointsLabel: "Legendary works" },
};

const SPORT_META = { label: "Sport", icon: Trophy, pointsLabel: "How it's played" };

/** The fifth skill is shown as "Sport" where the place has a traditional sport instead of a fighting art. */
function skillMeta(place: Place, key: SkillKey) {
  if (key === "reading") return SKILL_META.reading;
  return place.skills[key].kind === "sport" ? SPORT_META : SKILL_META[key];
}

/** What the guide says at the top of a skill: the fight and the sport need their own words. */
function guideTipFor(place: Place, key: SkillKey): string {
  if (key === "fighting") {
    const lesson = place.skills.fighting;
    if (lesson.title === "Thoda") {
      return "Move the crosshair over the legs below the red knee line and click to loose an arrow. Three hits out of five arrows win the round.";
    }
    if (lesson.kind === "sport") {
      return "This place has a traditional sport rather than a fighting art — read how it is played, then answer the question.";
    }
    return GUIDE_TIPS.fighting;
  }
  return GUIDE_TIPS[key];
}

/** The lesson for a skill: reading comes from the books data, the rest from the place. */
function lessonFor(place: Place, key: SkillKey): Lesson {
  if (key === "reading") return readingLesson(place.id) ?? place.skills.cooking;
  return place.skills[key];
}

type Props = {
  place: Place | null;
  level: number;
  learned: SkillKey[];
  nextPlaceName: string | null;
  isLastPlace: boolean;
  onLearn: (skill: SkillKey) => void;
  onNext: () => void;
  onClose: () => void;
};

export function PlacePanel({
  place,
  level,
  learned,
  nextPlaceName,
  isLastPlace,
  onLearn,
  onNext,
  onClose,
}: Props) {
  const [active, setActive] = useState<SkillKey>("cooking");
  const isMobile = useIsMobile();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [hasMore, setHasMore] = useState(false);

  // Tell the traveller when there is more below the fold.
  const checkMore = useCallback(() => {
    const el = contentRef.current;
    if (!el) return;
    setHasMore(el.scrollTop + el.clientHeight < el.scrollHeight - 32);
  }, []);

  useEffect(() => {
    if (!place) return;
    const timer = window.setTimeout(checkMore, 140);
    return () => window.clearTimeout(timer);
  }, [place, active, checkMore]);

  useEffect(() => {
    if (!place) return;
    setActive(SKILL_KEYS.find((key) => !learned.includes(key)) ?? "cooking");
    // Only when another place opens; stay on the lesson the traveller is reading otherwise.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.id]);

  const complete = SKILL_KEYS.every((key) => learned.includes(key));

  /** Move on to the next skill tab of this place. */
  function nextSkill() {
    const index = SKILL_KEYS.indexOf(active);
    setActive(SKILL_KEYS[(index + 1) % SKILL_KEYS.length] ?? active);
  }

  return (
    <Sheet open={place !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        ref={contentRef}
        side={isMobile ? "bottom" : "right"}
        onScroll={checkMore}
        className={cn(
          "gap-0 overflow-y-auto p-0",
          isMobile ? "h-[92dvh] rounded-t-2xl" : "w-full sm:max-w-lg",
        )}
      >
        {place && (
          <>
            <SheetHeader className="bg-panel-header px-6 pb-5 pt-6 text-left">
              {isMobile && (
                <div className="mb-2 flex items-center justify-between">
                  <Button variant="ghost" size="sm" onClick={onClose}>
                    <ArrowLeft className="size-4" />
                    Back to the map
                  </Button>
                  <span
                    className="mx-auto h-1.5 w-10 rounded-full bg-foreground/20"
                    aria-hidden="true"
                  />
                </div>
              )}
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Level {level} · {learned.length}/{SKILL_KEYS.length} skills
              </p>
              <SheetTitle className="font-display text-4xl font-normal leading-tight">
                {place.name}
              </SheetTitle>
              <SheetDescription className="text-base text-muted-foreground">
                {place.tagline}
              </SheetDescription>
            </SheetHeader>

            <div role="tablist" aria-label="Skills" className="grid grid-cols-6 border-y bg-card">
              {SKILL_KEYS.map((key) => {
                const meta = skillMeta(place, key);
                const Icon = meta.icon;
                const done = learned.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active === key}
                    onClick={() => setActive(key)}
                    className={cn(
                      "relative flex flex-col items-center gap-1 border-b-2 border-transparent px-1 py-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
                      active === key && "border-primary text-foreground",
                    )}
                  >
                    <span className="relative">
                      <Icon className="size-5" />
                      {done && (
                        <span className="absolute -right-2.5 -top-1.5 grid size-4 place-items-center rounded-full bg-success text-primary-foreground">
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    {meta.label}
                    {done && <span className="sr-only">(learned)</span>}
                  </button>
                );
              })}
            </div>

            <LessonView
              key={`${place.id}-${active}`}
              placeId={place.id}
              placeName={place.name}
              lesson={lessonFor(place, active)}
              guideTip={guideTipFor(place, active)}
              pointsLabel={skillMeta(place, active).pointsLabel}
              phrasebook={active === "language" ? phrasebookFor(place.id) : null}
              cookingGame={active === "cooking"}
              farmingGame={active === "farming"}
              readingGame={active === "reading"}
              languageLesson={active === "language"}
              fightingGame={active === "fighting" && place.skills.fighting.kind !== "sport"}
              thodaGame={active === "fighting" && place.skills.fighting.title === "Thoda"}
              done={learned.includes(active)}
              onNextSkill={nextSkill}
              onCorrect={() => onLearn(active)}
            />

            {complete && (
              <div className="mx-6 mb-8 rounded-xl border border-success/40 bg-success/10 p-5">
                <p className="font-display text-2xl">{place.name} complete!</p>
                {isLastPlace ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    You have travelled the whole trail and learned every skill on it.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Next on the trail: {nextPlaceName}.
                    </p>
                    <Button className="mt-4" onClick={onNext}>
                      Travel to {nextPlaceName}
                      <ArrowRight className="size-4" />
                    </Button>
                  </>
                )}
              </div>
            )}
          </>
        )}

        {place && hasMore && (
          <div className="pointer-events-none sticky bottom-0 z-10 flex justify-center bg-gradient-to-t from-background via-background/90 to-transparent pb-3 pt-8">
            <span className="rounded-full border bg-card px-3 py-1 text-xs font-medium shadow-sm">
              Scroll down for more
            </span>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

const NARRATION_KEY = "lesson";

/** The text the Listen button reads: the lesson's title, intro and points (or phrases). */
function lessonNarration(lesson: Lesson, phrasebook: PhraseGroup[] | null): string {
  const lines = [lesson.title, lesson.intro];
  if (phrasebook) {
    for (const group of phrasebook) {
      for (const item of group.phrases) lines.push(`${item.phrase}. ${item.meaning}`);
    }
  } else {
    lines.push(...lesson.points);
  }
  return lines.map(endSentence).join(" ");
}

/** End each line with a full stop so the voice pauses between them. */
function endSentence(text: string): string {
  const trimmed = text.trim();
  return /[.!?।॥]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function LessonView({
  placeId,
  placeName,
  lesson,
  guideTip,
  pointsLabel,
  phrasebook,
  cookingGame,
  farmingGame,
  readingGame,
  languageLesson,
  fightingGame,
  thodaGame,
  done,
  onNextSkill,
  onCorrect,
}: {
  placeId: string;
  placeName: string;
  lesson: Lesson;
  /** What the guide says at the top of this skill. */
  guideTip: string;
  pointsLabel: string;
  phrasebook: PhraseGroup[] | null;
  /** The cooking lesson is played as the 3D game (five dishes of the place) instead of the quiz. */
  cookingGame: boolean;
  /** The farming lesson is grown in the 3D field instead of the quiz. */
  farmingGame: boolean;
  /** The reading lesson is read in the 3D reading room instead of the quiz. */
  readingGame: boolean;
  /** The language lesson's phrases are spoken in that language, not in English. */
  languageLesson: boolean;
  /** The fighting lesson is played as the 3D fight instead of the quiz. */
  fightingGame: boolean;
  /** Thoda (archery) is played as the 3D archery contest instead of the quiz. */
  thodaGame: boolean;
  done: boolean;
  /** Goes to the next skill tab of the place. */
  onNextSkill: () => void;
  onCorrect: () => void;
}) {
  const [wrong, setWrong] = useState<number[]>([]);
  const bulbul = useBulbul();
  const phraseLanguage = phrasebookLanguage(placeId);

  // The phrases the language street uses: the phrasebook when there is one,
  // otherwise the short list from the lesson ("Namaskaram — Hello").
  const streetPhrases = phrasebook
    ? phrasebook.flatMap((group) => group.phrases)
    : lesson.points
        .map((point) => {
          const [phrase = point, ...rest] = point.split(" — ");
          return { phrase: phrase.trim(), meaning: rest.join(" — ").trim() || phrase.trim() };
        })
        .filter((item) => item.phrase.length > 0 && item.meaning.length > 0);

  // Sarvam Prism (Token Factory) picks the answer it is most sure of
  const [prism, setPrism] = useState<{ index: number; probability: number } | null>(null);
  const [prismBusy, setPrismBusy] = useState(false);
  const [prismError, setPrismError] = useState<string | null>(null);

  async function askPrism() {
    setPrismBusy(true);
    setPrismError(null);
    try {
      const pick = await prismPick({
        data: { question: lesson.quiz.question, options: lesson.quiz.options },
      });
      setPrism({ index: pick.index, probability: pick.probability });
    } catch (cause) {
      setPrismError(cause instanceof Error ? cause.message : "Prism could not answer.");
    } finally {
      setPrismBusy(false);
    }
  }
  // On a language lesson the phrases are spoken by their own language's voice,
  // so the English narration only reads the title and the intro.
  const narration = languageLesson
    ? [lesson.title, lesson.intro].map(endSentence).join(" ")
    : lessonNarration(lesson, phrasebook);
  const narrationState: BulbulState = bulbul.activeKey === NARRATION_KEY ? bulbul.state : "idle";

  return (
    <div role="tabpanel" className="space-y-6 px-6 py-6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl">{lesson.title}</h3>
          <ListenButton
            state={narrationState}
            onToggle={() => bulbul.speak(narration, NARRATION_LANGUAGE, NARRATION_KEY)}
            onStop={bulbul.stop}
          />
        </div>
        <p className="mt-2 leading-relaxed text-foreground/85">{lesson.intro}</p>
        {bulbul.error && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {bulbul.error}
          </p>
        )}
      </div>

      <GuideTip text={guideTip} />

      <TranslateLesson text={`${lesson.intro}\n\n${lesson.points.join("\n")}`} />

      {cookingGame ? (
        <CookingSection placeId={placeId} onCorrect={onCorrect} onNext={onNextSkill} />
      ) : farmingGame ? (
        <FarmGame placeId={placeId} onCorrect={onCorrect} onNext={onNextSkill} />
      ) : readingGame ? (
        <LibraryGame placeId={placeId} onCorrect={onCorrect} />
      ) : thodaGame ? (
        <ThodaGame onCorrect={onCorrect} />
      ) : fightingGame ? (
        <FightGame art={lesson.title} onCorrect={onCorrect} />
      ) : (
        <>
          {languageLesson && streetPhrases.length >= 3 ? (
            <LanguageStreet
              placeId={placeId}
              placeName={placeName}
              phrases={streetPhrases}
              languageCode={phraseLanguage}
              onCorrect={onCorrect}
            />
          ) : null}

          {phrasebook ? (
            <div className="space-y-5">
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Phrasebook · {phrasebook.reduce((sum, group) => sum + group.phrases.length, 0)}{" "}
                phrases
              </h4>
              {phrasebook.map((group) => (
                <section key={group.title}>
                  <h5 className="font-display text-lg">{group.title}</h5>
                  <dl className="mt-2 divide-y rounded-xl border bg-card">
                    {group.phrases.map((item) => {
                      const phraseKey = `phrase:${item.phrase}`;
                      const phraseState: BulbulState =
                        bulbul.activeKey === phraseKey ? bulbul.state : "idle";
                      return (
                        <div
                          key={item.phrase}
                          onPointerEnter={() => bulbul.prefetch(item.phrase, phraseLanguage)}
                          className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-2.5 text-sm"
                        >
                          <dt className="min-w-0 font-semibold">{item.phrase}</dt>
                          <dd className="min-w-0 text-muted-foreground">{item.meaning}</dd>
                          <SpeakIconButton
                            state={phraseState}
                            onToggle={() => bulbul.speak(item.phrase, phraseLanguage, phraseKey)}
                            label={`Hear "${item.phrase}"`}
                          />
                          <SayItButton phrase={item.phrase} languageCode={phraseLanguage} />
                        </div>
                      );
                    })}
                  </dl>
                </section>
              ))}
            </div>
          ) : languageLesson ? (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {pointsLabel}
              </h4>
              <dl className="mt-3 divide-y rounded-xl border bg-card">
                {lesson.points.map((point) => {
                  const [phrase = point, ...rest] = point.split(" — ");
                  const meaning = rest.join(" — ");
                  const phraseKey = `phrase:${phrase}`;
                  const phraseState: BulbulState =
                    bulbul.activeKey === phraseKey ? bulbul.state : "idle";
                  const language = phrasebookLanguage(placeId);
                  return (
                    <div
                      key={point}
                      onPointerEnter={() => bulbul.prefetch(phrase, language)}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-2.5 text-sm"
                    >
                      <dt className="min-w-0 font-semibold">{phrase}</dt>
                      <dd className="min-w-0 text-muted-foreground">{meaning}</dd>
                      <SpeakIconButton
                        state={phraseState}
                        onToggle={() => bulbul.speak(phrase, language, phraseKey)}
                        label={`Hear "${phrase}"`}
                      />
                      <SayItButton phrase={phrase} languageCode={language} />
                    </div>
                  );
                })}
              </dl>
            </div>
          ) : (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {pointsLabel}
              </h4>
              <ol className="mt-3 space-y-3">
                {lesson.points.map((point, index) => (
                  <li key={point} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                    <span className="grid size-6 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="rounded-xl border bg-card p-5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Quick check
            </h4>
            <p className="mt-2 font-medium">{lesson.quiz.question}</p>
            <div className="mt-3 grid gap-2">
              {lesson.quiz.options.map((option, index) => {
                const isAnswer = index === lesson.quiz.answer;
                const showCorrect = done && isAnswer;
                const showWrong = wrong.includes(index);
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={done || showWrong}
                    onClick={() => (isAnswer ? onCorrect() : setWrong((prev) => [...prev, index]))}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors",
                      !done && !showWrong && "hover:border-primary hover:bg-accent/50",
                      showCorrect && "border-success bg-success/15 font-medium",
                      showWrong && "border-destructive/40 text-muted-foreground line-through",
                      done && !isAnswer && "opacity-60",
                    )}
                  >
                    {option}
                    {showCorrect && <Check className="size-4 shrink-0 text-success" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 min-h-5 text-sm text-muted-foreground" aria-live="polite">
              {done
                ? "Skill learned."
                : wrong.length > 0
                  ? "Not quite — read the lesson again and have another go."
                  : ""}
            </p>

            {!done && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={prismBusy}
                  onClick={() => void askPrism()}
                >
                  <Sparkles className="size-4" />
                  {prismBusy ? "Asking Prism…" : "Ask Prism"}
                </Button>
                {prism && (
                  <p className="text-sm text-muted-foreground">
                    Prism picks &ldquo;{lesson.quiz.options[prism.index]}&rdquo; —{" "}
                    {Math.round(prism.probability * 100)}% confident.
                  </p>
                )}
                {prismError && (
                  <p role="alert" className="text-sm text-destructive">
                    {prismError}
                  </p>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

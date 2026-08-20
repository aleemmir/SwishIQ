import pandas as pd
import random
from pathlib import Path
from pydantic import BaseModel
from app.models.quizModels import Question, CorrectAnswer, DataPayload, QuizGeneratedData
from functools import lru_cache

class DraftQuestionResult(BaseModel):
    answers: list[str]
    rand_season: int
    rand_pick: int
    player: str
    correct_answer: str

class AwardQuestionResult(BaseModel):
    answers: list[str]
    rand_season: int
    rand_award: str
    correct_answer: str

class StatQuestionResult(BaseModel):
    answers: list[str]
    rand_season: int
    rand_stat: str
    stat_value: float
    correct_answer: str
    stat_label: str

def generate_questions() -> QuizGeneratedData:
    q_types = [get_draft_question, get_award_question, get_stats_question]

    questions = []
    correct_answers = []
    seen_descriptions = set()

    while len(questions) < 10: # 10 for ten questions
        rand_index = random.randint(0, len(q_types) - 1)
        result = q_types[rand_index](f"{len(questions)+1}")

        description = result.answersResult.description
        if description in seen_descriptions:
            continue
     
        questions.append(result.answersResult)
        correct_answers.append(result.correctAnswer)
        seen_descriptions.add(description)

    return QuizGeneratedData(
        questions=questions,
        correct_answers=correct_answers
    )

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

@lru_cache(maxsize=None)
def load_df(filename: str) -> pd.DataFrame:
    return pd.read_csv(DATA_DIR / filename)

# Draft Pick History

def get_draft_question(id: str) -> DataPayload:
    topics = [['overall_pick', 'player'], ['overall_pick', 'college']]

    result = None
    while result is None:
        # Use a random number to determine the topic of question
        rand_col = random.randint(0, len(topics) - 1)
        topic = topics[rand_col]
        result = get_draft_answers(topic[0], topic[1])

    if rand_col == 0:
        question_description = f"Who is the No. {result.rand_pick} pick in the {result.rand_season} nba draft"
    else:
        question_description = f"Which college did {result.player} attend"

    answersResult = Question(
        id=id,
        description=question_description,
        answers=result.answers
    )

    correctAnswer = CorrectAnswer(
        id=id,
        correctAnswer=result.correct_answer
    )

    return DataPayload(
        answersResult=answersResult,
        correctAnswer=correctAnswer
    )

def get_draft_answers(q_type: str, a_type: str) -> DraftQuestionResult | None: 
    original_df = load_df("Draft Pick History.csv")
    # filter out rows where the answer column itself is missing (e.g. no college on record)
    df = original_df[original_df[q_type].notna() & original_df[a_type].notna()]

    # Get a random nba season
    rand_season = random.randint(1984, 2025)
    rand_season_df = df[df['season'] == rand_season]

    # Get a random pick number from random season
    draft_length = len(rand_season_df)
    if draft_length == 0:
        return None
    
    #end = 30 if draft_length >= 30 else draft_length
    rand_pick = random.randint(1, 10)

    row = df[(df['season'] == rand_season) & (df[q_type] == rand_pick)]
    if row.empty:
        return None

    correct_answer = row[a_type].iloc[0]
    answers = [correct_answer]

    # Get random pick positions around that random number
    while len(answers) < 4: 
        near_rand_pick = random.randint(max(1, rand_pick - 4), min(10, rand_pick + 4))
        if near_rand_pick == rand_pick:
            continue
        
        near_row = df[(df['season'] == rand_season) & (df[q_type] == near_rand_pick)]
        if near_row.empty:
            continue
        
        candidate = near_row[a_type].iloc[0]
        if candidate not in answers:
            answers.append(candidate)

    random.shuffle(answers)

    return DraftQuestionResult(
        answers=answers,
        rand_season=rand_season,
        rand_pick=rand_pick,
        player=row['player'].iloc[0],
        correct_answer=correct_answer
    )

# Player Award Shares

def get_award_question(id: str) -> DataPayload:
    result = None
    while result is None:
        result = get_award_answers()

    question_description = f"Who won the {result.rand_season} {result.rand_award.upper()} award"

    answersResult = Question(
        id=id,
        description=question_description,
        answers=result.answers
    )

    correctAnswer = CorrectAnswer(
        id=id,
        correctAnswer=result.correct_answer
    )

    return DataPayload(
        answersResult=answersResult,
        correctAnswer=correctAnswer
    )

def get_award_answers() -> AwardQuestionResult | None: 
    df = load_df("Player Award Shares.csv")

    # Get a random nba season
    rand_season = random.randint(1956, 2025)
    rand_season_df = df[df['season'] == rand_season]

    # Pick a random award from random season
    awards = ["nba clutch_poy", "nba dpoy", "nba mip", "nba mvp", "nba smoy"]

    rand_award = None
    rand_award_df = None

    for award in awards:
        candidate_df = rand_season_df[rand_season_df['award'] == award]
        if not candidate_df.empty:
            rand_award = award
            rand_award_df = candidate_df
            break

    if rand_award is None:
        return None

    row = rand_award_df[rand_award_df['winner'] == True]
    if row.empty:
        return None
    
    correct_answer = row['player'].iloc[0]
    answers = [correct_answer]

    candidates = (
        rand_award_df.loc[rand_award_df['player'] != correct_answer, 'player']
        .unique()
        .tolist()
    )
    random.shuffle(candidates)

    for candidate in candidates:
        if len(answers) >= 4:
            break
        answers.append(candidate)

    if len(answers) < 4:
        return None

    random.shuffle(answers)

    return AwardQuestionResult(
        answers=answers,
        rand_season=rand_season,
        rand_award=rand_award,
        correct_answer=correct_answer,
    )

# Player Per Game Stats

def get_stats_question(id: str) -> DataPayload:
    result = None
    while result is None:
        result = get_stats_answers()

    stat_formatted = ''.join(word[0] for word in result.rand_stat.split("_")).upper()

    question_description = f"Who was the league leader in {stat_formatted} in {result.rand_season} with {result.stat_value} {result.stat_label}"

    answersResult = Question(
        id=id,
        description=question_description,
        answers=result.answers
    )

    correctAnswer = CorrectAnswer(
        id=id,
        correctAnswer=result.correct_answer
    )

    return DataPayload(
        answersResult=answersResult,
        correctAnswer=correctAnswer
    )

def get_stats_answers() -> StatQuestionResult | None:
    df = load_df("Player Per Game.csv")

    stat_columns = ['pts_per_game', 'ast_per_game', 'trb_per_game', 'stl_per_game', 'blk_per_game', 'tov_per_game']

    rand_season = random.randint(1978, 2025)  # 1978 steals/blocks/turnovers were track
    rand_stat = random.choice(stat_columns)

    STAT_LABELS = {
        "pts_per_game": "points",
        "ast_per_game": "assists",
        "trb_per_game": "rebounds",
        "stl_per_game": "steals",
        "blk_per_game": "blocks",
        "tov_per_game": "turnovers",
    }

    stat_label = STAT_LABELS[rand_stat]

    rand_szn_df = df[(df['season'] == rand_season) & df[rand_stat].notna()]
    rand_szn_sorted_df = rand_szn_df.sort_values(by=rand_stat, ascending=False)

    row = rand_szn_sorted_df.iloc[0]
    correct_answer = row['player']
    stat_value = row[rand_stat]
    answers = [correct_answer]

    while len(answers) < 4:
        rand_rank = random.randint(1, 7)
        near_row = rand_szn_sorted_df.iloc[rand_rank]
        
        candidate = near_row['player']
        if candidate not in answers:
            answers.append(candidate)

    random.shuffle(answers)

    return StatQuestionResult(
        answers=answers,
        rand_season=rand_season,
        rand_stat=rand_stat,
        stat_value=stat_value,
        correct_answer=correct_answer,
        stat_label=stat_label
    )



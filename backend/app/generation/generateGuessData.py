import pandas as pd
import random
from pathlib import Path
from pydantic import BaseModel
from functools import lru_cache

class GuessGamePayload(BaseModel):
    player_name: str
    hints: list[str]


DATA_DIR = Path(__file__).resolve().parent.parent / "data"

@lru_cache(maxsize=None)
def load_df(filename: str) -> pd.DataFrame:
    return pd.read_csv(DATA_DIR / filename)


def get_player_list():
    df = load_df("All-Star Selections.csv")
    players = df['player'].unique().tolist()

    random.shuffle(players)

    return players

def get_mystery_player() -> GuessGamePayload:

    career_info_df = load_df("Player Career Info.csv")
    all_star_df = load_df("All-Star Selections.csv")
    player_pg_df = load_df("Player Per Game.csv")

    # Select random player from list of all stars
    player_list = all_star_df['player_id'].unique().tolist()
    rand_num = random.randint(0, len(player_list) - 1)
    rand_player_id = player_list[rand_num]

    all_star_selections = str(len(all_star_df[all_star_df['player_id'] == rand_player_id]))

    if all_star_selections == '1':
        all_star_selections_str = f'I have {all_star_selections} all-star appearance'
    else:
        all_star_selections_str = f'I have {all_star_selections} all-star appearances'

    # Use rand_player_id to find their row in career_info_df
    row = career_info_df[career_info_df['player_id'] == rand_player_id]

    player_name = row['player'].iloc[0]

    end_year = row['to'].iloc[0]
    current_year = career_info_df['to'].max()
    isActive_str = str("I am active" if end_year == current_year else "I am not active")

    injured_players = {'lillada01', 'halibty01', 'irvinky01', 'sabondo01'}  # player_ids

    if rand_player_id in injured_players:
        isActive_str = "I am active"
    else:
        isActive_str = "I am active" if end_year == current_year else "I am not active"
  
    start_year = str(row['from'].iloc[0])
    start_year_str = f'I made my debut in {start_year}'

    position = str(row['pos'].iloc[0])
    position_str = f"Here is my position: {position}"

    height_inches = row['ht_in_in'].iloc[0]
    height_str = f'I am {int(height_inches // 12)} ft. {int(height_inches % 12)} in.'

    colleges = row['colleges'].iloc[0]
    if pd.isna(colleges):
        colleges_str = f'I did not go to college'
    else:
        colleges_str = f'I went to {colleges} for college'

    teams_list = player_pg_df.loc[player_pg_df['player_id'] == rand_player_id, 'team'].unique().tolist()

    for team in ['2TM', '3TM', '4TM', '5TM']:
        if team in teams_list:
            teams_list.remove(team)

    teams = ", ".join(teams_list)
    teams_str = f'I played for {teams}'

    return GuessGamePayload(
        player_name=player_name,
        hints=[position_str, height_str, isActive_str, all_star_selections_str, colleges_str, start_year_str, teams_str],
    )







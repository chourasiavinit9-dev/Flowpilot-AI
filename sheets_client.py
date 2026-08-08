"""
Generic Sheets helpers. Each workflow treats its tab as a simple table.
"""
import config


def get_rows(sheets_service, tab_name: str, range_suffix: str = "A2:Z1000"):
    range_ = f"{tab_name}!{range_suffix}"
    result = (
        sheets_service.spreadsheets()
        .values()
        .get(spreadsheetId=config.SPREADSHEET_ID, range=range_)
        .execute()
    )
    return result.get("values", [])


def update_row(sheets_service, tab_name: str, row_num: int, start_col: str, end_col: str, values: list):
    range_ = f"{tab_name}!{start_col}{row_num}:{end_col}{row_num}"
    body = {"values": [values]}
    sheets_service.spreadsheets().values().update(
        spreadsheetId=config.SPREADSHEET_ID, range=range_, valueInputOption="RAW", body=body
    ).execute()


def append_row(sheets_service, tab_name: str, values: list):
    range_ = f"{tab_name}!A1"
    body = {"values": [values]}
    sheets_service.spreadsheets().values().append(
        spreadsheetId=config.SPREADSHEET_ID,
        range=range_,
        valueInputOption="RAW",
        insertDataOption="INSERT_ROWS",
        body=body,
    ).execute()

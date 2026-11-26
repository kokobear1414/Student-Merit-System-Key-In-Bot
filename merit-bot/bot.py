"""
Merit Key-In Bot
================

A standalone Selenium bot that logs in to the Merit System website as a
student council member and keys in matric numbers from a CSV file,
one by one, exactly like a person would.

It is NOT part of the website - it only talks to it through the browser.

Usage:
    python bot.py --activity 3
    python bot.py --activity 3 --csv students.csv --url https://your-app.vercel.app
"""

import argparse
import csv
import os
import sys
import time
from datetime import datetime
from getpass import getpass

from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


# --------------------------------
# SETTINGS
# --------------------------------

def parse_args():
    parser = argparse.ArgumentParser(description="Key in merit for students listed in a CSV file.")
    parser.add_argument("--activity", required=True, type=int,
                        help="Activity ID (shown in the Activities table on the Merit Key-In page)")
    parser.add_argument("--csv", default="students.csv",
                        help="CSV file with a 'matric_number' column (default: students.csv)")
    parser.add_argument("--url", default=os.getenv("MERIT_URL", "http://localhost:3000"),
                        help="Website address (default: $MERIT_URL or http://localhost:3000)")
    parser.add_argument("--matric", default=os.getenv("COUNCIL_MATRIC"),
                        help="Council member matric number (default: $COUNCIL_MATRIC)")
    parser.add_argument("--password", default=os.getenv("COUNCIL_PASSWORD"),
                        help="Council member password (default: $COUNCIL_PASSWORD, otherwise asks)")
    parser.add_argument("--delay", type=float, default=1.0,
                        help="Seconds to pause between students so you can watch (default: 1)")
    parser.add_argument("--headless", action="store_true",
                        help="Run Chrome without opening a window")
    return parser.parse_args()


# --------------------------------
# READ CSV
# --------------------------------

def read_matric_numbers(path):
    with open(path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)

        if "matric_number" not in (reader.fieldnames or []):
            sys.exit(f"ERROR: {path} must have a 'matric_number' column header.")

        numbers = []
        seen = set()
        for row in reader:
            number = (row["matric_number"] or "").strip()
            if number and number not in seen:
                numbers.append(number)
                seen.add(number)

    return numbers


# --------------------------------
# WEBSITE STEPS
# --------------------------------

def login(driver, wait, base_url, matric, password):
    print("Bot: Opening login page")
    driver.get(f"{base_url}/login")

    wait.until(EC.presence_of_element_located((By.ID, "matric"))).send_keys(matric)
    driver.find_element(By.ID, "password").send_keys(password)
    driver.find_element(By.ID, "loginButton").click()

    # Either we reach the dashboard, or an error message appears.
    wait.until(lambda d: "/dashboard" in d.current_url or d.find_elements(By.ID, "loginError"))

    if "/dashboard" not in driver.current_url:
        sys.exit("ERROR: Login failed - " + driver.find_element(By.ID, "loginError").text)

    print("Bot: Logged in as", matric)


def open_activity(driver, wait, base_url, activity_id):
    driver.get(f"{base_url}/council/activities/{activity_id}")

    try:
        wait.until(EC.presence_of_element_located((By.ID, "matricNumber")))
    except TimeoutException:
        sys.exit(f"ERROR: Could not open activity {activity_id}. "
                 "Check the ID exists and that this account is a student council member.")

    name = driver.find_element(By.ID, "activityName").text
    points = driver.find_element(By.ID, "activityPoints").text
    print(f"Bot: Activity -> {name} ({points} points)")


def key_in(driver, wait, matric_number):
    # Remember the current result number, so we know when a NEW result arrives.
    old_seq = driver.find_element(By.ID, "result").get_attribute("data-seq")

    matric_input = driver.find_element(By.ID, "matricNumber")
    matric_input.clear()
    matric_input.send_keys(matric_number)

    driver.find_element(By.ID, "submitButton").click()

    wait.until(lambda d: d.find_element(By.ID, "result").get_attribute("data-seq") != old_seq)

    result = driver.find_element(By.ID, "result")
    return result.get_attribute("data-outcome"), result.text


# --------------------------------
# MAIN
# --------------------------------

def main():
    args = parse_args()

    matric_numbers = read_matric_numbers(args.csv)
    if not matric_numbers:
        sys.exit(f"ERROR: No matric numbers found in {args.csv}")

    council_matric = args.matric or input("Council matric number: ").strip()
    council_password = args.password or getpass("Council password: ")
    base_url = args.url.rstrip("/")

    options = webdriver.ChromeOptions()
    if args.headless:
        options.add_argument("--headless=new")

    driver = webdriver.Chrome(options=options)
    driver.maximize_window()
    wait = WebDriverWait(driver, 20)

    print("================================")
    print("      MERIT BOT STARTED")
    print("================================")
    print(f"Website : {base_url}")
    print(f"Students: {len(matric_numbers)} from {args.csv}")
    print()

    results = []
    try:
        login(driver, wait, base_url, council_matric, council_password)
        open_activity(driver, wait, base_url, args.activity)

        for i, number in enumerate(matric_numbers, start=1):
            print()
            print(f"[{i}/{len(matric_numbers)}] Processing: {number}")

            try:
                outcome, message = key_in(driver, wait, number)
            except TimeoutException:
                outcome, message = "timeout", "No response from website"

            print(f"   -> {outcome.upper()}: {message}")
            results.append({"matric_number": number, "outcome": outcome, "message": message})

            time.sleep(args.delay)

    finally:
        driver.quit()

    # --------------------------------
    # SUMMARY + REPORT
    # --------------------------------

    report_path = f"report_activity{args.activity}_{datetime.now():%Y%m%d_%H%M%S}.csv"
    with open(report_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["matric_number", "outcome", "message"])
        writer.writeheader()
        writer.writerows(results)

    counts = {}
    for r in results:
        counts[r["outcome"]] = counts.get(r["outcome"], 0) + 1

    print()
    print("================================")
    print("      MERIT BOT FINISHED")
    print("================================")
    for outcome, count in counts.items():
        print(f"{outcome:>10}: {count}")
    print(f"Report saved to {report_path}")


if __name__ == "__main__":
    main()

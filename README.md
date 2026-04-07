# Simple Data Comparator

A lightweight tool to compare Excel (.xlsx, .xls) and CSV files side-by-side. Perfect for verifying data synchronization between SQL Server and Snowflake schemas, or any other data sources.

## Features

- ✅ Compare columns across multiple files
- ✅ Identify missing or mismatched columns
- ✅ Row-by-row data comparison with cell-level differences
- 📊 Generate HTML reports with visual status indicators
- 🛡️ Robust error handling with detailed logging
- 📝 Support for Excel (.xlsx, .xls) and CSV formats

## Project Structure

```
Report Center/
├── data/                           ← Put your data files here
│   ├── sql.xlsx                    ← Export from SQL
│   ├── snowflake-raw.xlsx          ← Or any other files to compare
│   └── file1.csv, file2.csv        ← CSV files supported too
├── reports/                        ← Auto-generated HTML reports
├── scripts/
│   └── compare.js                  ← Entry point
├── src/
│   └── simpleComparator.js         ← Core comparison logic
├── package.json
└── README.md
```

## Quick Start

### Installation

No installation needed beyond npm dependencies:

```bash
npm install
```

### Generate Test Data

To test with sample data, create CSV files in the `data/` folder:

**data/file1.csv:**
```
Name,Age,City,Email
John Doe,28,New York,john@example.com
Jane Smith,34,Los Angeles,jane@example.com
Bob Johnson,45,Chicago,bob@example.com
```

**data/file2.csv:**
```
Name,Age,City,Email
John Doe,28,New York,john@example.com
Jane Smith,35,Los Angeles,jane@example.com
Alice Williams,29,Houston,alice@example.com
```

### Run a Comparison

#### Using npm script (recommended):

```bash
npm run compare -- data/file1.csv data/file2.csv
```

#### Or using node directly:

```bash
node scripts/compare.js data/file1.csv data/file2.csv
```

#### Compare multiple files:

```bash
npm run compare -- data/file1.csv data/file2.csv data/file3.csv
```

## How It Works

### Step 1: File Loading
- Reads Excel or CSV files
- Validates file format and content
- Shows row/column count for each file

### Step 2: Column Comparison
- Extracts column headers from all files
- Identifies missing columns
- Reports which files have each column

### Step 3: Data Comparison
- Compares row-by-row between first two files
- Detects cell-level differences
- Shows summary of matching vs. mismatching rows
- Displays first 5 mismatches in console

### Step 4: Report Generation
- Creates HTML report in `reports/` folder
- Named by date: `report-2026-04-07.html`
- Color-coded status (✅ green, ❌ red)

## Viewing the HTML Report

### Option 1: Open in VS Code
Right-click the HTML file in the file explorer → "Open with Live Preview"

### Option 2: Open in Browser
- Navigate to `reports/` folder
- Double-click the `.html` file to open in default browser

### What's in the Report
- **Generated timestamp** - When the report was created
- **Files compared** - Names of all input files
- **Column Status** - Pass/fail for column matching
- **Data Status** - Pass/fail and statistics for data comparison
- **Metrics Table** - Count of matching and mismatching rows

## Console Output

When you run a comparison, you'll see:

```
📥 LOADING FILES...

✅ file1.csv: 4 rows, 4 columns
✅ file2.csv: 4 rows, 4 columns

📋 COLUMN COMPARISON
============================================================
✅ All columns match across all files

📊 DATA COMPARISON
============================================================

❌ Row 2, Column "Age"
  file1.csv: 34
  file2.csv: 35

📈 Summary:
  ✅ Matching rows: 2
  ❌ Mismatching rows: 2

[HH:MM:SS] ℹ️ Report saved: reports\report-2026-04-07.html

============================================================
✨ Comparison Complete
============================================================
```

## Supported File Formats

- **Excel:** `.xlsx`, `.xls`
- **Comma-Separated:** `.csv`

## Error Handling

The tool includes robust error handling for:
- Missing files
- Invalid file formats
- Corrupted Excel files
- Empty file content
- Missing sheet tabs

All errors are logged with timestamps and detailed messages.

## Examples

### Compare SQL with Snowflake Raw:

```bash
npm run compare -- data/sql.xlsx data/snowflake-raw.xlsx
```

### Compare all Snowflake schemas:

```bash
npm run compare -- data/snowflake-raw.xlsx data/snowflake-latest.xlsx data/snowflake-public.xlsx
```

### Compare CSV exports:

```bash
npm run compare -- data/export1.csv data/export2.csv
```

## Tips

📌 **Use descriptive filenames** - Makes reports clearer  
📌 **Check console output first** - Details before opening HTML  
📌 **Reports auto-save** - No manual export needed  
📌 **Date-based naming** - Multiple reports per day overwrite  

## That's it! 🎉

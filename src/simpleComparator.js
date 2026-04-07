import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

class SimpleComparator {
  /**
   * Log message with consistent formatting
   */
  static log(message, level = 'info') {
    const timestamp = new Date().toISOString().slice(11, 19);
    const prefix = level === 'error' ? '❌' : level === 'warn' ? '⚠️' : 'ℹ️';
    console.log(`[${timestamp}] ${prefix} ${message}`);
  }

  /**
   * Read Excel or CSV file
   */
  static readFile(filepath) {
    if (!fs.existsSync(filepath)) {
      throw new Error(`File not found: ${filepath}`);
    }

    const ext = path.extname(filepath).toLowerCase();
    if (!['.xlsx', '.xls', '.csv'].includes(ext)) {
      throw new Error(`Invalid file type: ${ext}. Supported: .xlsx, .xls, .csv`);
    }

    let data = [];
    let columns = [];

    try {
      if (ext === '.xlsx' || ext === '.xls') {
        const workbook = XLSX.readFile(filepath);
        if (!workbook.SheetNames.length) {
          throw new Error(`No sheets found in file: ${filepath}`);
        }
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        data = XLSX.utils.sheet_to_json(sheet);
        columns = data.length > 0 ? Object.keys(data[0]) : [];
      } else if (ext === '.csv') {
        const workbook = XLSX.read(fs.readFileSync(filepath), { type: 'buffer' });
        if (!workbook.SheetNames.length) {
          throw new Error(`No data found in file: ${filepath}`);
        }
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        data = XLSX.utils.sheet_to_json(sheet);
        columns = data.length > 0 ? Object.keys(data[0]) : [];
      }
    } catch (error) {
      throw new Error(`Error reading file ${filepath}: ${error.message}`);
    }

    if (data.length === 0) {
      this.log(`Warning: File ${filepath} contains no data rows`, 'warn');
    }

    return { data, columns, filename: path.basename(filepath) };
  }

  /**
   * Compare columns across files
   */
  static compareColumns(files) {
    if (!files || files.length === 0) {
      this.log('Error: No files provided for comparison', 'error');
      return { allMatch: false, totalColumns: 0, columnsByFile: {} };
    }

    console.log('\n📋 COLUMN COMPARISON\n' + '='.repeat(60));

    const allColumns = new Set();
    const fileColumns = {};

    // Collect all columns
    files.forEach(file => {
      fileColumns[file.filename] = new Set(file.columns);
      file.columns.forEach(col => allColumns.add(col));
    });

    let hasIssues = false;

    // Check for missing columns
    allColumns.forEach(col => {
      const status = files.map(f => ({
        file: f.filename,
        present: fileColumns[f.filename].has(col),
        present_text: fileColumns[f.filename].has(col) ? '✅' : '❌'
      }));

      const allPresent = status.every(s => s.present);
      if (!allPresent) {
        hasIssues = true;
        console.log(`\nColumn: "${col}"`);
        status.forEach(s => {
          console.log(`  ${s.present_text} ${s.file}`);
        });
      }
    });

    if (!hasIssues) {
      console.log('✅ All columns match across all files\n');
    }

    return {
      allMatch: !hasIssues,
      totalColumns: allColumns.size,
      columnsByFile: fileColumns
    };
  }

  /**
   * Compare data rows
   */
  static compareData(files) {
    if (!files || files.length === 0) {
      this.log('Error: No files provided for comparison', 'error');
      return { match: false, differences: [] };
    }

    if (files.length < 2) {
      this.log('Error: Need at least 2 files to compare', 'error');
      return { match: false, differences: [] };
    }

    console.log('📊 DATA COMPARISON\n' + '='.repeat(60));

    const file1 = files[0];
    const file2 = files[1];
    const differences = [];

    // Check row count
    if (file1.data.length !== file2.data.length) {
      console.log(`\n⚠️  Row count mismatch:`);
      console.log(`  ${file1.filename}: ${file1.data.length} rows`);
      console.log(`  ${file2.filename}: ${file2.data.length} rows`);
      differences.push({
        type: 'ROW_COUNT',
        file1: file1.filename,
        file2: file2.filename,
        file1_count: file1.data.length,
        file2_count: file2.data.length
      });
    }

    // Compare rows
    const minRows = Math.min(file1.data.length, file2.data.length);
    let dataMatches = 0;
    let dataMismatches = 0;

    for (let i = 0; i < minRows; i++) {
      const row1 = file1.data[i];
      const row2 = file2.data[i];

      const mismatch = this.compareRow(row1, row2, i + 1, file1.filename, file2.filename);
      if (mismatch.hasMatch) {
        dataMatches++;
      } else {
        dataMismatches++;
        if (dataMismatches <= 5) { // Show first 5 mismatches only
          mismatch.issues.forEach(issue => {
            console.log(`\n❌ Row ${issue.row}, Column "${issue.column}"`);
            console.log(`  ${file1.filename}: ${issue.value1}`);
            console.log(`  ${file2.filename}: ${issue.value2}`);
          });
        }
        differences.push(mismatch);
      }
    }

    if (dataMismatches > 5) {
      console.log(`\n... and ${dataMismatches - 5} more mismatches`);
    }

    console.log(`\n📈 Summary:`);
    console.log(`  ✅ Matching rows: ${dataMatches}`);
    console.log(`  ❌ Mismatching rows: ${dataMismatches}`);

    return {
      match: dataMismatches === 0,
      matchingRows: dataMatches,
      mismatchingRows: dataMismatches,
      differences: differences
    };
  }

  /**
   * Compare single row
   */
  static compareRow(row1, row2, rowNum, file1Name, file2Name) {
    const issues = [];
    
    // Compare common columns
    const cols = new Set([...Object.keys(row1), ...Object.keys(row2)]);
    
    cols.forEach(col => {
      const val1 = String(row1[col] || '').trim();
      const val2 = String(row2[col] || '').trim();
      
      if (val1 !== val2) {
        issues.push({
          row: rowNum,
          column: col,
          value1: val1 || '(empty)',
          value2: val2 || '(empty)'
        });
      }
    });

    return {
      hasMatch: issues.length === 0,
      row: rowNum,
      issues: issues
    };
  }

  /**
   * Generate report
   */
  static generateReport(results, filenames) {
    try {
      if (!results || !filenames || filenames.length === 0) {
        throw new Error('Invalid report data provided');
      }

      const timestamp = new Date().toLocaleString();
    
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Data Comparison Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
    h1 { color: #333; }
    .status { padding: 10px; margin: 10px 0; border-radius: 4px; }
    .status.pass { background: #d4edda; color: #155724; }
    .status.fail { background: #f8d7da; color: #721c24; }
    .section { margin: 20px 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background: #f8f9fa; font-weight: bold; }
    .footer { font-size: 12px; color: #666; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>📊 Data Comparison Report</h1>
    <p>Generated: ${timestamp}</p>
    <p>Files compared: ${filenames.join(', ')}</p>
    
    <div class="section">
      <h2>📋 Column Status</h2>
      <div class="status ${results.columns.allMatch ? 'pass' : 'fail'}">
        ${results.columns.allMatch ? '✅ All columns match' : '❌ Column mismatches found'}
      </div>
      <p>Total unique columns: ${results.columns.totalColumns}</p>
    </div>
    
    <div class="section">
      <h2>📊 Data Status</h2>
      <div class="status ${results.data.match ? 'pass' : 'fail'}">
        ${results.data.match ? '✅ All data matches' : '❌ Data mismatches found'}
      </div>
      <table>
        <tr>
          <th>Metric</th>
          <th>Count</th>
        </tr>
        <tr>
          <td>Matching rows</td>
          <td>${results.data.matchingRows}</td>
        </tr>
        <tr>
          <td>Mismatching rows</td>
          <td>${results.data.mismatchingRows}</td>
        </tr>
      </table>
    </div>

    <div class="footer">
      <p>This is a simple comparison. For detailed issues, check the console output.</p>
    </div>
  </div>
</body>
</html>`;

      const reportsDir = 'reports';
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }

      const reportPath = path.join(reportsDir, `report-${new Date().toISOString().slice(0,10)}.html`);
      fs.writeFileSync(reportPath, html);
      this.log(`Report saved: ${reportPath}`, 'info');
      return reportPath;
    } catch (error) {
      this.log(`Error generating report: ${error.message}`, 'error');
      throw error;
    }
  }
}

export default SimpleComparator;

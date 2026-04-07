import SimpleComparator from '../src/simpleComparator.js';

/**
 * Simple comparison script
 * Usage: node compare.js file1.xlsx file2.xlsx file3.xlsx
 * 
 * Examples:
 *   Compare SQL with Snowflake Raw:
 *   node compare.js data/sql.xlsx data/snowflake-raw.xlsx
 *
 *   Compare all Snowflake schemas:
 *   node compare.js data/snowflake-raw.xlsx data/snowflake-latest.xlsx data/snowflake-public.xlsx
 */

function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log(`
Usage: node compare.js <file1> <file2> [file3]

Examples - Compare SQL with Snowflake:
  node compare.js data/sql.xlsx data/snowflake-raw.xlsx
  node compare.js data/sql.xlsx data/snowflake-latest.xlsx

Examples - Compare Snowflake schemas:
  node compare.js data/snowflake-raw.xlsx data/snowflake-latest.xlsx
  node compare.js data/snowflake-raw.xlsx data/snowflake-public.xlsx

Supported formats: .xlsx, .xls, .csv
    `);
    process.exit(1);
  }

  try {
    console.log('\n📥 LOADING FILES...\n');

    // Read all files
    const files = args.map(filepath => {
      const file = SimpleComparator.readFile(filepath);
      console.log(`✅ ${file.filename}: ${file.data.length} rows, ${file.columns.length} columns`);
      return file;
    });

    // Compare columns
    const columnResults = SimpleComparator.compareColumns(files);

    // Compare data (first 2 files)
    const dataResults = SimpleComparator.compareData(files.slice(0, 2));

    // Generate report
    SimpleComparator.generateReport(
      { columns: columnResults, data: dataResults },
      files.map(f => f.filename)
    );

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('✨ Comparison Complete');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

main();

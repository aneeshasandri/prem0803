const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

// Set the project directory to 'src/components'
const projectDir = path.join(__dirname, '..', 'src', 'components');

// Create a new workbook and worksheet
const workbook = new ExcelJS.Workbook();
const worksheet = workbook.addWorksheet('API and UI Functionality Report');

// Add header row
worksheet.columns = [
  { header: 'Module Name', key: 'module', width: 20 },
  { header: 'API Used', key: 'api', width: 30 },
  { header: 'Functionality Implemented', key: 'functionality', width: 40 },
  { header: 'Method Type', key: 'method', width: 15 },
  { header: 'Purpose', key: 'purpose', width: 40 },
  { header: 'Frontend/UI Feature', key: 'uiFeature', width: 40 },
];

// Define the UI features to keep (only sort, pagination, and search)
// const uiEventMappings = {
//   sort: 'Sorting: Sort data in table',
//   pagination: 'Pagination: Navigate through pages',
//   search: 'Search: Filter results based on input',
// };

// Function to parse files and extract API calls and UI features
function parseFiles(dir) {
  fs.readdirSync(dir).forEach(file => {
    const filePath = path.join(dir, file);
    const stats = fs.statSync(filePath);

    if (stats.isDirectory()) {
      parseFiles(filePath); // Recursively parse subdirectories
    } else if (file.endsWith('.js')) {
      try {
        const content = fs.readFileSync(filePath, 'utf-8');

        // Improved regex to match function calls (post, get, put, del) and handle variations
        const apiCalls = content.match(/\b(post|get|put|del)\s*\(\s*['"].*?['"].*?\)/g);

        // Extract UI features like sort, pagination, search
        const uiFeatures = content.match(/sort|pagination|search/g);

        // If UI features are found, map them to their descriptions
        const mappedUiFeatures = uiFeatures ? uiFeatures : ['None'];

        // If API calls are found, add them to the Excel worksheet
        if (apiCalls) {
          apiCalls.forEach(api => {
            const apiFunction = api.split('(')[0].trim(); // Extract the function name (post, get, put, del)
            worksheet.addRow({
              module: filePath.replace(projectDir, ''), // Strip the project directory path from the module name
              api: api,                                // API call (full line)
              functionality: `${apiFunction.toUpperCase()} API Call`, // Functionality type
              method: apiFunction.toUpperCase(),       // API method (GET, POST, PUT, DELETE)
              purpose: 'Data fetch or manipulation',   // Purpose of the API
              uiFeature: mappedUiFeatures.join(', '),  // Mapped UI features with more context
            });
          });
        }
      } catch (err) {
        console.error(`Error reading file ${file}:`, err);
      }
    }
  });
}

// Start parsing files and extracting data
parseFiles(projectDir);

// Save the report to an Excel file
async function generateReport() {
  try {
    // Write the data to the Excel file
    await workbook.xlsx.writeFile('API_UI_Report.xlsx');
    console.log('API and UI functionality report generated: API_UI_Report.xlsx');
  } catch (err) {
    console.error('Error saving the Excel file:', err);
  }
}

// Call the function to save the report
generateReport();

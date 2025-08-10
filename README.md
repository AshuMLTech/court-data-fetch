# Court Data Fetcher & Mini-Dashboard

A web application that fetches case details, orders, and judgments from Delhi High Court's official website. Built with Encore.ts backend and React frontend for local development.

## 🏛️ Court Target

**Delhi High Court** (https://delhihighcourt.nic.in/)

This application targets the Delhi High Court's case status portal, which provides public access to case information without requiring authentication.

## ✨ Features

- **Case Search**: Search by case type, case number, and filing year
- **Case Details**: View parties, filing dates, hearing dates, and case status
- **Orders & Judgments**: Access PDF links for court orders and judgments with pagination
- **Real PDF Downloads**: Download actual court documents directly from Delhi High Court website
- **PDF Viewing**: View PDFs in browser before downloading
- **Live Court Data**: Fetches real-time data from official court website
- **Query Logging**: All searches are logged for monitoring and debugging
- **Dashboard**: View search statistics and query history
- **Error Handling**: User-friendly error messages for invalid cases or site issues
- **Mock Data Fallback**: Test cases available when real court data is unavailable
- **Health Monitoring**: Built-in health checks for system monitoring

## 🧪 Test Cases

Use these test cases to verify the application is working correctly:

### Working Test Cases (Mock Data Fallback)

1. **Writ Petition (Civil)**
   - Case Type: `W.P.(C)`
   - Case Number: `123`
   - Filing Year: `2024`
   - Expected: Rajesh Kumar vs State of Delhi case with 2 downloadable orders

2. **Criminal Appeal**
   - Case Type: `CRL.A`
   - Case Number: `456`
   - Filing Year: `2023`
   - Expected: State vs Amit Singh case with downloadable bail order

3. **First Appeal from Order**
   - Case Type: `FAO`
   - Case Number: `789`
   - Filing Year: `2022`
   - Expected: ABC Company Ltd vs XYZ Corporation with downloadable stay order

4. **Bail Application**
   - Case Type: `BAIL APPLN`
   - Case Number: `101`
   - Filing Year: `2024`
   - Expected: Priya Sharma bail application with downloadable order

5. **Civil Suit (Original Side)**
   - Case Type: `CS(OS)`
   - Case Number: `202`
   - Filing Year: `2021`
   - Expected: Delhi Metro case with multiple downloadable orders

### Real Court Data

For real court data, try searching for actual cases from Delhi High Court. The application will:
1. First attempt to fetch real data from delhihighcourt.nic.in
2. Parse case details, parties, dates, and status
3. Extract actual PDF links for orders and judgments
4. Download real court documents when available
5. Fall back to mock data if real data is unavailable

## 🛠️ Technology Stack

### Backend
- **Encore.ts**: TypeScript backend framework
- **PostgreSQL**: Database for storing case data and query logs
- **Web Scraping**: Direct HTTP requests to Delhi High Court website
- **Real-time PDF Extraction**: Parses actual court website for document links
- **Health Checks**: Built-in monitoring endpoints

### Frontend
- **React**: User interface framework
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Styling and responsive design
- **shadcn/ui**: UI component library
- **React Query**: Data fetching and caching
- **Real PDF Download**: Browser-based PDF download from court servers

### Development Tools
- **Vitest**: Testing framework
- **ESLint & Prettier**: Code quality and formatting

## 📁 Project Structure

```
court-data-fetcher/
├── backend/
│   └── court/
│       ├── encore.service.ts      # Service definition
│       ├── db.ts                  # Database configuration
│       ├── migrations/            # Database migrations
│       ├── types.ts               # TypeScript interfaces
│       ├── search.ts              # Case search API
│       ├── scraper.ts             # Enhanced web scraping with real PDF extraction
│       ├── logs.ts                # Query logs API
│       ├── orders.ts              # Orders API with pagination
│       ├── case_types.ts          # Case types API
│       └── health.ts              # Health check endpoint
├── frontend/
│   ├── App.tsx                    # Main app component
│   ├── pages/
│   │   ├── Home.tsx               # Case search page
│   │   └── Dashboard.tsx          # Query logs dashboard
│   └── components/
│       ├── Navbar.tsx             # Navigation component
│       ├── CaseSearchForm.tsx     # Search form
│       └── CaseDetails.tsx        # Enhanced case results with real PDF download
├── tests/
│   ├── backend/                   # Backend tests
│   ├── frontend/                  # Frontend tests
│   └── setup.ts                   # Test configuration
└── README.md
```

## 🚀 Local Development Setup

### Prerequisites

- **Node.js** (v18 or later) - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **VS Code** (recommended) - [Download here](https://code.visualstudio.com/)

### Step-by-Step Setup

#### 1. Clone the Repository

```bash
git clone https://github.com/your-username/court-data-fetcher.git
cd court-data-fetcher
```

#### 2. Install Node.js Dependencies

```bash
npm install
```

#### 3. Install Encore CLI Globally

```bash
npm install -g @encore.dev/cli
```

#### 4. Verify Encore Installation

```bash
encore version
```

You should see the Encore version number. If you get an error, restart your terminal and try again.

#### 5. Initialize Encore (First Time Only)

If this is your first time using Encore, you may need to initialize it:

```bash
encore auth login
```

Follow the prompts to create a free Encore account or login. This is only needed once per machine.

#### 6. Start the Development Server

```bash
npm run dev
```

Or alternatively:

```bash
encore run
```

#### 7. Access the Application

Once the server starts, you'll see output like:

```
API Base URL: http://localhost:4000
Web UI:       http://localhost:4000
```

Open your browser and navigate to: **http://localhost:4000**

### 🎯 Testing the Application

1. **Open the application** in your browser at http://localhost:4000

2. **Try a test case first**:
   - Case Type: `W.P.(C)`
   - Case Number: `123`
   - Filing Year: `2024`
   - Click "Search Case"

3. **Try searching for real cases**:
   - Use actual case numbers from Delhi High Court
   - The system will attempt to fetch real data first
   - Real court documents will be marked as "Official Document"

4. **Test PDF functionality**:
   - Click "View" to open PDF in new tab
   - Click "Download" to download PDF to your device
   - Real court PDFs will be downloaded directly from delhihighcourt.nic.in

5. **Check the Dashboard** - Click "Dashboard" in the navigation to see query logs

### 🔧 Development Commands

```bash
# Start development server
npm run dev

# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Type check
npm run type-check

# Format code
npm run format
```

### 📊 API Endpoints

The backend automatically exposes these endpoints:

- `POST /court/search` - Search for case details
- `GET /court/case-types` - Get available case types
- `GET /court/logs` - Get query logs for dashboard
- `GET /court/cases/:caseId/orders` - Get case orders with pagination
- `GET /health` - Health check endpoint

### 🗄️ Database

Encore automatically manages the PostgreSQL database for you. The database schema is created from migration files in `backend/court/migrations/`.

To reset the database (if needed):

```bash
encore db reset court
```

### 🧪 Running Tests

```bash
# Run all tests
npm test

# Run backend tests only
npm test tests/backend

# Run frontend tests only
npm test tests/frontend

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm run test:coverage
```

### 📄 Real PDF Download Features

The application now includes enhanced PDF download functionality that fetches real documents from Delhi High Court:

#### Real Court Data Integration
1. **Live Website Scraping**: Connects to delhihighcourt.nic.in in real-time
2. **Multiple URL Attempts**: Tries different court website endpoints for maximum compatibility
3. **Enhanced HTML Parsing**: Extracts case details, parties, dates, and document links
4. **Real PDF Detection**: Identifies and extracts actual court document URLs
5. **Document Verification**: Validates PDF content before download

#### Download Methods
1. **Direct Court Downloads**: Downloads PDFs directly from Delhi High Court servers
2. **Content Type Validation**: Verifies documents are actual PDFs
3. **HTML Document Handling**: Processes court viewer pages to extract direct PDF links
4. **Fallback Mechanisms**: Multiple fallback methods ensure document accessibility
5. **Error Recovery**: Graceful handling of network issues and broken links

#### PDF Sources
- **Primary**: Real court documents from delhihighcourt.nic.in
- **Secondary**: Court document viewer pages with embedded PDFs
- **Fallback**: Mock data for testing and demonstration
- **Error Handling**: Comprehensive error messages for inaccessible documents

#### User Experience
- **Live Data Indicators**: Clear badges showing when documents are from official court website
- **Progress Feedback**: Real-time download status with loading indicators
- **Multiple Options**: Both "View" and "Download" buttons for each document
- **Source Transparency**: Shows document URLs and sources
- **Error Recovery**: Automatic fallbacks when primary download methods fail

### 🔍 How It Works

#### Enhanced Web Scraping Approach

The application now uses advanced scraping techniques for Delhi High Court:

1. **Multiple Endpoint Testing**: Tries various court website URLs for maximum compatibility
2. **Comprehensive Form Submission**: Submits case search requests with proper headers
3. **Advanced HTML Parsing**: Uses multiple regex patterns to extract case information
4. **Real PDF Link Extraction**: Identifies actual court document URLs
5. **Document Type Detection**: Distinguishes between PDFs, viewer pages, and error pages
6. **Fallback Chain**: Systematic fallback from real data to mock data

#### Real Court Data Processing

1. **Case Information Extraction**:
   - Parties (Petitioner/Plaintiff vs Respondent/Defendant)
   - Filing dates and hearing dates
   - Case status and current stage
   - Court orders and judgments

2. **Document Link Processing**:
   - Direct PDF links from court servers
   - Document viewer page URLs
   - Order and judgment download links
   - File metadata extraction

3. **Data Validation**:
   - Content type verification
   - URL accessibility testing
   - Document integrity checks
   - Error page detection

#### Why Real Scraping Might Fail

1. **Website Maintenance**: Court websites may be temporarily down
2. **Structure Changes**: Court websites frequently update their layout
3. **CAPTCHA Protection**: Some requests may trigger verification
4. **Rate Limiting**: Too many requests might get blocked
5. **Network Issues**: Connectivity problems or server downtime
6. **Case Availability**: Some cases may not have digital documents

#### Mock Data Strategy

The application includes comprehensive fallback data:

- **5 Test Cases**: Covering different case types and scenarios
- **Realistic Data**: Includes parties, dates, orders, and PDF links
- **Seamless Fallback**: Automatically uses mock data when real scraping fails
- **Development Friendly**: Always works for testing and demonstration
- **Clear Indicators**: Shows when using test data vs real court data

### 🛡️ Security Features

- **Input Sanitization**: All user inputs are validated and sanitized
- **No Sensitive Data**: Only public case information is accessed
- **Error Handling**: Graceful handling of network and parsing errors
- **PDF Security**: Safe PDF handling with proper error boundaries
- **CORS Compliance**: Proper cross-origin request handling
- **Rate Limiting**: Respectful scraping with appropriate delays

### 📈 Monitoring & Logging

- **Health Checks**: Built-in health endpoint at `/health`
- **Query Logs**: All searches are logged with success/failure status
- **Error Tracking**: Detailed error messages for debugging
- **Dashboard**: Visual representation of system health
- **PDF Access Logs**: Track PDF download attempts and success rates
- **Real Data Metrics**: Monitor real vs mock data usage

### 🔧 VS Code Setup

#### Recommended Extensions

Install these VS Code extensions for the best development experience:

1. **TypeScript and JavaScript Language Features** (built-in)
2. **ES7+ React/Redux/React-Native snippets**
3. **Prettier - Code formatter**
4. **ESLint**
5. **Tailwind CSS IntelliSense**
6. **Auto Rename Tag**
7. **Bracket Pair Colorizer**

#### VS Code Settings

Create `.vscode/settings.json` in your project root:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "emmet.includeLanguages": {
    "typescript": "html",
    "typescriptreact": "html"
  }
}
```

### 🚨 Troubleshooting

#### Common Issues

1. **Encore CLI not found**
   ```bash
   npm install -g @encore.dev/cli
   # Restart your terminal
   encore version
   ```

2. **Port already in use**
   ```bash
   # Kill process on port 4000
   npx kill-port 4000
   # Or use a different port
   encore run --port 4001
   ```

3. **Database connection errors**
   ```bash
   encore db reset court
   encore run
   ```

4. **Real court data not loading**
   - Check if delhihighcourt.nic.in is accessible
   - Verify case details are correct and exist
   - Check browser console for network errors
   - Use test cases to verify system functionality

5. **PDF download issues**
   - Check browser's download settings
   - Ensure pop-up blocker is disabled for the site
   - Try using the "View" button first
   - Check if the court document still exists online

6. **Network/CORS errors**
   - Some court documents may have access restrictions
   - Try accessing the court website directly to verify document availability
   - Check browser console for detailed error messages

#### Getting Help

- Check the [Encore.ts documentation](https://encore.dev/docs)
- Review the query logs in the dashboard
- Check browser console for frontend errors
- Use the test cases to verify basic functionality
- Monitor the health endpoint for system status

### 🔮 Development Tips

1. **Start with test cases** to verify the system is working
2. **Test real court data** by searching for actual case numbers
3. **Monitor the dashboard** to see success/failure rates for real vs mock data
4. **Use browser dev tools** to debug PDF download issues
5. **Check the terminal** for backend scraping logs
6. **Use the health endpoint** (`/health`) to verify system status

### 📝 Making Changes

#### Adding New Features

1. **Backend**: Add new API endpoints in `backend/court/`
2. **Frontend**: Add new components in `frontend/components/`
3. **Database**: Create new migration files in `backend/court/migrations/`
4. **Tests**: Add tests in `tests/backend/` or `tests/frontend/`

#### Enhancing Court Data Extraction

1. **Update scraper.ts**: Add new parsing patterns for different court websites
2. **Add new case types**: Update case_types.ts with additional court case categories
3. **Improve PDF detection**: Enhance PDF link extraction patterns
4. **Add new courts**: Extend the system to support other high courts

### 🎉 You're Ready!

Your Court Data Fetcher application should now be running locally with real PDF download capabilities. You can:

- Search for real cases from Delhi High Court
- Download actual court documents and orders
- View live case status and hearing dates
- Monitor queries in the dashboard
- Develop new features for other courts
- Run tests to ensure everything works

The system will automatically attempt to fetch real court data first, and fall back to test data when needed. Look for the "Live Court Data" and "Official Document" badges to identify real court information.

Happy coding! 🚀

## ⚠️ Disclaimer

This application is for educational and research purposes only. It accesses only publicly available information from court websites. Users should respect the terms of service of the court websites and use the application responsibly. The application does not store or redistribute court documents - it only provides direct links to publicly available documents on official court websites.

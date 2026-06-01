# Backpack KTP Prototype

A React/Vite prototype for the Backpack job costing workflow, created for the University of Suffolk and McCann KTP interview task.

## Live Demo

Live deployed prototype:  
https://backpack-ktp-prototype.vercel.app/


## Project Overview

This prototype demonstrates an end-to-end workflow for capturing, reviewing and reporting job costs:

1. Login and role-based access
2. Job List / assigned work queue
3. Operative Job Cost Capture
4. QS Review Dashboard
5. Reports / Export screen

The aim is to show how job information can move from field operatives to QS review and then into management reporting through one consistent workflow.

## Tech Stack

- React
- Vite
- JavaScript
- Tailwind CSS
- Lucide React Icons

## How to Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

```text
http://localhost:5173/
```

## Demo Flow

1. Login as an Operative.
2. Open the Job List screen.
3. Select an assigned job.
4. Complete the Job Cost Capture form.
5. Submit the job for QS review.
6. Open the QS Review Dashboard.
7. Approve, query or reject the job.
8. Open Reports / Export and check that totals update.

## Notes

This is a prototype using sample data and in-memory state. A production version would use secure authentication, backend APIs, database storage, file storage for evidence, offline sync and deployment monitoring.

## Author

Palak Nagar  
KTP Associate Candidate

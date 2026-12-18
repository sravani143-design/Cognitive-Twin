# Cognitive Twin
### Your Living Digital Reflection

**Cognitive Twin is an AI-powered platform designed to help individuals understand how they think, learn, and grow by creating a digital representation of their cognitive abilities and thinking patterns.**

## About the Project

Have you ever wondered why two people approach the same problem so differently?

Every individual has a unique way of processing information, solving problems, making decisions, and learning new things. However, we don't always understand our own cognitive strengths or recognise the areas where we can improve.

This thought led to the creation of **Cognitive Twin**.

The project aims to go beyond traditional personality assessments and career recommendation systems. Instead of simply providing users with a score or a one-time report, Cognitive Twin creates a structured cognitive profile that can be used to generate personalised insights and development recommendations.

The larger vision is to build a system that evolves alongside an individual as they learn, practise, and develop new abilities.

## What Does Cognitive Twin Do?

Cognitive Twin brings together cognitive assessments, machine learning, and AI-powered analysis to provide a more personalised approach to self-understanding.

### Key Features

**1. Cognitive Assessment**
- Evaluates multiple dimensions of cognitive performance.
- Covers 18 cognitive dimensions, including focus, memory, logical reasoning, creativity, spatial reasoning, numerical ability, and more.
- Generates a structured cognitive profile based on assessment results.

**2. Digital Mind Profile**
- Converts assessment results into a visual cognitive profile.
- Provides insights into individual strengths and areas for improvement.
- Uses visual representations to make cognitive patterns easier to understand.

**3. AI-Powered Intelligence**
- Uses Google's Gemini AI for personalised cognitive insights.
- Generates recommendations based on individual profiles.
- Provides contextual explanations rather than just presenting scores.

**4. Career Matching**
- Uses a K-Nearest Neighbors (KNN) algorithm to compare cognitive profiles against predefined career benchmarks.
- Identifies career paths with similar cognitive patterns.
- Provides insights into potential career directions.

**5. Personalised Growth Roadmaps**
- Identifies potential skill gaps.
- Generates structured career development roadmaps.
- Breaks larger learning goals into manageable stages.

**6. Learning and Progress Tracking**
- Includes personalised study planning.
- Provides behavioural tracking and performance-trend visualisations.
- Helps users monitor their development over time.

## How It Works

Cognitive Twin follows a structured workflow:

1. **Assessment:** The user completes cognitive assessments.
2. **Profiling:** Assessment results are organised into a multidimensional cognitive profile.
3. **Analysis:** Machine learning algorithms identify similarities between the user's profile and predefined benchmarks.
4. **Personalisation:** AI generates insights, career suggestions, and development recommendations.
5. **Growth:** Users can follow personalised roadmaps and monitor their progress.

The long-term vision is to make this a continuous process rather than a one-time assessment.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Programming Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Build Tool | Vite |
| Machine Learning | K-Nearest Neighbors (KNN) |
| AI Integration | Google Gemini API |
| Database / Backend Integration | Firebase |
| Visualisation | Recharts |
| Server | Node.js and Express |
| Animations | Motion |

## System Architecture

Cognitive Twin combines two complementary approaches:

**Machine Learning Layer**
- Processes cognitive profile vectors.
- Calculates distances between user profiles and career benchmarks.
- Identifies the nearest matching career profiles using KNN.

**AI Intelligence Layer**
- Interprets cognitive assessment information.
- Generates personalised insights.
- Creates career and learning recommendations.

**Fallback Mechanism**

The platform also incorporates locally available benchmark profiles, heuristic analysis, and predefined insights to provide alternative processing when AI services are unavailable.

## Getting Started

### Prerequisites
- Node.js
- npm
- Google Gemini API key (for AI-powered features)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/sravani143-design/Cognitive-Twin.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Cognitive-Twin
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the root directory and add your Gemini API key:

   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local address displayed in your terminal.

**Note:** Keep your API keys private and never commit environment files containing secrets to GitHub.

## Project Vision

Cognitive Twin is built around the belief that understanding ourselves should not be limited to a one-time assessment.

People learn, change, develop new skills, and discover new strengths throughout their lives. A system designed to understand an individual should be capable of evolving with them.

The long-term goal is to explore how AI and machine learning can support more personalised approaches to cognitive understanding, career exploration, and continuous personal development.

## Current Status

Cognitive Twin is an evolving project. The current implementation focuses on cognitive assessment, profile generation, AI-powered insights, career matching, and personalised development tools.

Further development will focus on improving the accuracy of cognitive modelling, expanding assessment capabilities, and making the system more adaptive over time.

## Disclaimer

Cognitive Twin is an exploratory cognitive profiling and personal development platform. Its assessments and recommendations are not clinical or psychological diagnoses, and career matches should be treated as guidance rather than definitive predictions.

---

**Cognitive Twin — Understand your mind. Discover your potential.**

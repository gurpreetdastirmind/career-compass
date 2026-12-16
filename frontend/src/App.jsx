import { useEffect, useState } from 'react';
import WelcomeScreen from './screens/WelcomeScreen.jsx';
import SurveyScreen from './screens/SurveyScreen.jsx';
import ResultsScreen from './screens/ResultsScreen.jsx';
import DetailScreen from './screens/DetailScreen.jsx';
import { fetchQuestionnaire, getRecommendations } from './api.js';

export default function App() {
  const [screen, setScreen] = useState('welcome'); // welcome | survey | results | detail
  const [questionnaire, setQuestionnaire] = useState(null);
  const [profile, setProfile] = useState({ stream: '', subjects: [], answers: {} });
  const [result, setResult] = useState(null);
  const [activeCareer, setActiveCareer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchQuestionnaire()
      .then(setQuestionnaire)
      .catch(err => setError(err.message));
  }, []);

  const reset = () => {
    setProfile({ stream: '', subjects: [], answers: {} });
    setResult(null);
    setActiveCareer(null);
    setError(null);
    sessionStorage.clear();
    setScreen('welcome');
  };

  const startSurvey = (stream, subjects) => {
    setProfile(p => ({ ...p, stream, subjects }));
    setScreen('survey');
  };

  const submitSurvey = async (answers) => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        version: questionnaire.version,
        stream: profile.stream,
        subjects: profile.subjects,
        answers
      };
      const res = await getRecommendations(payload);
      setResult(res);
      setScreen('results');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (error && !questionnaire) {
    return (
      <div className="container">
        <div className="card">
          <h2>Could not load the app</h2>
          <p className="muted">{error}</p>
          <p className="muted">Make sure the backend is running on http://127.0.0.1:3001</p>
        </div>
      </div>
    );
  }

  if (!questionnaire) {
    return <div className="container">Loading…</div>;
  }

  return (
    <div className="container">
      {screen === 'welcome' && (
        <WelcomeScreen
          questionnaire={questionnaire}
          profile={profile}
          onStart={startSurvey}
        />
      )}
      {screen === 'survey' && (
        <SurveyScreen
          questionnaire={questionnaire}
          initialAnswers={profile.answers}
          onBack={() => setScreen('welcome')}
          onSubmit={submitSurvey}
          loading={loading}
          error={error}
        />
      )}
      {screen === 'results' && result && (
        <ResultsScreen
          result={result}
          onExplore={(c) => { setActiveCareer(c); setScreen('detail'); }}
          onRestart={reset}
        />
      )}
      {screen === 'detail' && activeCareer && (
        <DetailScreen
          career={activeCareer}
          onBack={() => setScreen('results')}
          onRestart={reset}
        />
      )}
    </div>
  );
}
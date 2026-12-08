/**
 * Coquille applicative : orchestre l'authentification, l'état du
 * questionnaire, les données Firestore et la vue affichée.
 */
import { useEffect, useState } from 'react';
import { C } from './theme.js';
import { useAuth } from './hooks/useAuth.js';
import { useResponses } from './hooks/useResponses.js';
import { useQuestionnaire } from './hooks/useQuestionnaire.js';
import { Sidebar } from './components/Sidebar.jsx';
import { AddQuestionModal } from './components/AddQuestionModal.jsx';
import { LoginView } from './views/LoginView.jsx';
import { BuilderView } from './views/BuilderView.jsx';
import { FormView } from './views/FormView.jsx';
import { DashboardView } from './views/DashboardView.jsx';
import { CommerciauxView } from './views/CommerciauxView.jsx';

export default function App() {
  const auth = useAuth();
  const data = useResponses(auth.user);
  // La liste des commerciaux sert à masquer par défaut, chez les autres, une
  // question créée par un commercial.
  const questionnaire = useQuestionnaire(auth.user, data.commerciaux);
  const [view, setView] = useState('builder');

  // Vue d'arrivée après connexion : dashboard pour un admin, builder sinon.
  // Dépend de l'uid (et non de l'objet user) pour ne se déclencher qu'au
  // changement de compte, pas à chaque rendu.
  const uid = auth.user?.uid;
  useEffect(() => {
    if (uid) setView(auth.isAdmin ? 'dashboard' : 'builder');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const navigate = (next) => {
    questionnaire.cancelEdit();
    setView(next);
  };

  if (auth.checking) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: C.navy,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'rgba(255,255,255,.5)',
          fontSize: 14,
        }}
      >
        Chargement…
      </div>
    );
  }

  if (!auth.user) {
    return (
      <div style={{ width: '100%', height: '100%', background: C.navy }}>
        <LoginView {...auth} />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative', background: C.navy }}>
      <div style={{ display: 'flex', height: '100%', animation: 'fadeIn .3s ease' }}>
        <Sidebar
          view={view}
          setView={navigate}
          isAdmin={auth.isAdmin}
          user={auth.user}
          questionCount={questionnaire.questions.length}
          commercialCount={data.commerciaux.length}
          onLogout={auth.logout}
        />

        <main
          style={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            background: C.bg,
            minWidth: 0,
          }}
        >
          {view === 'builder' && (
            <BuilderView
              questionnaire={questionnaire}
              commerciaux={data.commerciaux}
              user={auth.user}
              isAdmin={auth.isAdmin}
              onPreview={() => navigate('formulaire')}
            />
          )}

          {view === 'formulaire' && (
            <FormView
              // Remonter le parcours à zéro à chaque entrée dans la vue.
              key="form"
              questions={questionnaire.questions}
              user={auth.user}
              saveState={data.saveState}
              onSubmit={(answers) => data.saveResponse(answers, auth.user)}
              onResetSaveState={data.resetSaveState}
              onBack={() => navigate('builder')}
            />
          )}

          {view === 'dashboard' && auth.isAdmin && (
            <DashboardView
              responses={data.responses}
              commerciaux={data.commerciaux}
              questions={questionnaire.questions}
              hasData={data.hasData}
              importing={data.importing}
              onImport={data.importHistorical}
            />
          )}

          {view === 'commerciaux' && auth.isAdmin && (
            <CommerciauxView
              commerciaux={data.commerciaux}
              seedState={data.seedState}
              onSeed={() => data.seed(questionnaire.questions)}
              onToggleActive={data.toggleCommercialActive}
              onAdd={data.addCommercial}
            />
          )}
        </main>
      </div>

      {questionnaire.showAddModal && (
        <AddQuestionModal
          adder={questionnaire.adder}
          onConfirm={questionnaire.confirmAdd}
          onClose={questionnaire.closeAddModal}
        />
      )}
    </div>
  );
}

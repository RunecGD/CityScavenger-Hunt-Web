import { useMemo } from "react";
import WelcomeScreen from "./components/WelcomeScreen";
import QuestScreen from "./components/QuestScreen";
import CompletedScreen from "./components/CompletedScreen";
import AdminPanel from "./components/AdminPanel";
import { useQuestState } from "./hooks/useQuestState";

export default function App() {
  const quest = useQuestState();

  const isAdmin = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has("admin");
  }, []);

  if (isAdmin) {
    return <AdminPanel />;
  }

  switch (quest.phase) {
    case "welcome":
      return <WelcomeScreen onStart={quest.startQuest} />;

    case "playing":
      return (
        <QuestScreen
          currentStep={quest.currentStep}
          completedSteps={quest.completedSteps}
          showHint={quest.showHint}
          showSuccess={quest.showSuccess}
          onCompleteStep={quest.completeStep}
          onDismissSuccess={quest.dismissSuccess}
          onToggleHint={quest.toggleHint}
          onReset={quest.resetQuest}
        />
      );

    case "completed":
      return <CompletedScreen onReset={quest.resetQuest} />;

    default:
      return <WelcomeScreen onStart={quest.startQuest} />;
  }
}

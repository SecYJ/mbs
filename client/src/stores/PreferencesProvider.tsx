import { useEffect, type ReactNode } from "react";

import { PreferencesContext } from "@/stores/preferences.context";
import { readStoredPreferences } from "@/stores/preferences.storage";

const PreferencesHydrator = () => {
    const preferencesActor = PreferencesContext.useActorRef();

    useEffect(() => {
        preferencesActor.send({ type: "HYDRATE", preferences: readStoredPreferences() });
    }, [preferencesActor]);

    return null;
};

export const PreferencesProvider = ({ children }: { children: ReactNode }) => (
    <PreferencesContext.Provider>
        <PreferencesHydrator />
        {children}
    </PreferencesContext.Provider>
);

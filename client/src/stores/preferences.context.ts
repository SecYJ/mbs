import { createActorContext } from "@xstate/react";

import { preferencesMachine } from "@/stores/preferences.machine";

export const PreferencesContext = createActorContext(preferencesMachine);

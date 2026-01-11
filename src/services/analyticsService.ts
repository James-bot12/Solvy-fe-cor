import { v4 as uuidv4 } from 'uuid';

const ANON_ID_KEY = 'anonymous_id';

// retrieves anonymous ID from localStorage if it exists, otherwise creates and stores a new one
export const getAnonymousId = (): string => {
  let anonId = localStorage.getItem(ANON_ID_KEY);
  if (!anonId) {
    anonId = uuidv4();
    localStorage.setItem(ANON_ID_KEY, anonId);
  }
  return anonId;
};


// captures and tracks any events and sends them to the backend when invoked.
// @eventName: the name of the event to be captured
// @properties: any additional properties to be included in the event
// TODO: eventName must be synchronized with backend (especially if the backend only accepts certain enumerated names)
export const trackEvent = (eventName: string, properties: Record<string, any> = {}) => {
  const eventData = {
    event: eventName,
    properties: {
      ...properties,
      timestamp: new Date().toISOString(),
      anonymous_id: getAnonymousId(), // anon ID to track activities before log in occurs
    },
  };

  // TODO: integrate with backend
  console.log('KPI Event Captured:', JSON.stringify(eventData, null, 2));
};
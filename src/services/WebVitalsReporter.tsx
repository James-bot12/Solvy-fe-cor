import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { onCLS, onFCP, onINP, onLCP, onTTFB, Metric } from 'web-vitals';

// currently only logs to console
function emitCustomEvent(eventName: string, detail: object) {
  console.log(eventName, detail);

  // TODO: integrate with backend
  // const body = JSON.stringify(detail);
  // const url = 'https://your-analytics-api.com/track';
  // if (navigator.sendBeacon) {
  //   navigator.sendBeacon(url, body);
  // } else {
  //   fetch(url, { body, method: 'POST', keepalive: true });
  // }
}


function WebVitalsReporter() {
  const location = useLocation();
  const pathRef = useRef(location.pathname);
  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    const reportMetric = (metric: Metric) => {
      const reportData = {
        name: metric.name,
        value: metric.value,
        route: pathRef.current,
      };
      
      emitCustomEvent('web_vital_reported', reportData);
    };

    onCLS(reportMetric);
    onFCP(reportMetric);
    onINP(reportMetric);
    onLCP(reportMetric);
    onTTFB(reportMetric);

  }, []);

  // dont render anything
  return null;
}

export default WebVitalsReporter;
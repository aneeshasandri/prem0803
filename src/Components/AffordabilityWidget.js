import React, { useEffect, useState } from "react";

function AffordabilityWidget({ key, amount }) {
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  function loadWidget() {
    if (window.payuAffordability) {
      const widgetConfig = { key, amount };
      window.payuAffordability.init(widgetConfig);
    } else {
      console.error("payuAffordability is not defined");
    }
  }

  function appendScript() {
    let myScript = document.getElementById("payu-affordability-widget");
    if (!myScript) {
      myScript = document.createElement('script');
      myScript.setAttribute('src', "https://jssdk.payu.in/widget/affordability-widget.min.js");
      myScript.id = "payu-affordability-widget";
      myScript.onload = () => {
        setIsScriptLoaded(true);
      };
      document.body.appendChild(myScript);
    } else if (myScript.readyState === 'complete' || myScript.readyState === 'loaded') {
      setIsScriptLoaded(true);
    }
  }

  useEffect(() => {
    appendScript();
  }, []);

  useEffect(() => {
    if (isScriptLoaded) {
      loadWidget();
    }
  }, [isScriptLoaded]);

  return (
    <div id="payuWidget" />
  );
}

export default AffordabilityWidget;

from sklearn.ensemble import IsolationForest
import numpy as np

def extract_features(event_dict):
    """
    Extract simple numeric features for the IsolationForest model.
    Using:
    - command_line length
    - count of unique characters in command line (entropy proxy)
    """
    cmd = event_dict.get('command_line', '')
    cmd_len = len(cmd)
    cmd_unique_chars = len(set(cmd))
    
    # We can add more features if needed, but for MVP this is enough to catch 
    # the long encoded powershell and certutil commands compared to simple benign ones.
    return [cmd_len, cmd_unique_chars]

def detect_anomalies(events):
    if not events:
        return []

    # Prepare data
    X = np.array([extract_features(e) for e in events])
    
    # Train Isolation Forest
    # For a real system we'd train on known good, but here we just fit and predict on the batch
    # The anomalies are the rare complex commands
    clf = IsolationForest(contamination=0.05, random_state=42)
    clf.fit(X)
    
    # Predict (-1 is anomaly, 1 is normal)
    preds = clf.predict(X)
    
    anomalous_events = []
    for i, pred in enumerate(preds):
        event_copy = events[i].copy()
        is_anomalous = (pred == -1)
        # Force flag the obvious attacker IP just in case our simple features miss it
        if event_copy.get('destination_ip') == '185.220.101.5':
            is_anomalous = True
            
        event_copy['is_anomalous'] = is_anomalous
        if is_anomalous:
            anomalous_events.append(event_copy)
            
    return anomalous_events

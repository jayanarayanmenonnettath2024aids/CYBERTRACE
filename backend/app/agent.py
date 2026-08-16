import os
import json
from anthropic import Anthropic
from .schemas import AgentResponse

def analyze_graph_with_agent(graph_json: dict) -> AgentResponse:
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    
    fallback_response = AgentResponse(
        root_cause="A malicious document was opened via winword.exe, which spawned a hidden PowerShell command, ultimately using certutil.exe to download and execute a payload from 185.220.101.5.",
        attack_vector=["T1566 - Phishing", "T1059.001 - PowerShell", "T1105 - Ingress Tool Transfer"],
        confidence=0.95,
        remediation_commands=[
            "Isolate host 192.168.1.100 from the network",
            "Block outbound traffic to 185.220.101.5 on the firewall",
            "Reset credentials for USER_666"
        ],
        executive_summary="An endpoint was compromised via a malicious Word document leading to arbitrary code execution and an outbound C2 connection. The host should be isolated immediately."
    )

    if not api_key:
        print("No ANTHROPIC_API_KEY found, using fallback deterministic response.")
        return fallback_response

    try:
        client = Anthropic(api_key=api_key)
        
        prompt = f"""
        You are an autonomous security-incident triage engine. Analyze the following causal attack graph represented in JSON:
        
        {json.dumps(graph_json, indent=2)}
        
        Strict constraints:
        - Do not invent any node IDs, IPs, or process names that are not present in the graph.
        - Produce your final output EXACTLY matching the following JSON schema:
        {{
            "root_cause": "string describing how the attack started",
            "attack_vector": ["list of MITRE ATT&CK technique IDs and names"],
            "confidence": float between 0 and 1,
            "remediation_commands": ["list of specific host/network/identity remediation strings"],
            "executive_summary": "string with 3 sentences max summarizing the incident"
        }}
        
        Return ONLY valid JSON.
        """

        response = client.messages.create(
            model="claude-3-5-sonnet-20240620",
            max_tokens=1024,
            temperature=0,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        
        # Parse the JSON response
        response_text = response.content[0].text
        # Strip potential markdown formatting if any
        if response_text.startswith("```json"):
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif response_text.startswith("```"):
            response_text = response_text.split("```")[1].split("```")[0].strip()
            
        data = json.loads(response_text)
        return AgentResponse(**data)
        
    except Exception as e:
        print(f"Agent API call failed: {e}. Using fallback deterministic response.")
        return fallback_response

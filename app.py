from flask import Flask, jsonify, request, send_from_directory
import os
import time
from dotenv import dotenv_values



app = Flask(__name__, static_folder='static')

# In-memory database of heritage collections
collections = []

# Demo Data for Seeding
DEMO_COLLECTIONS = [
    {
        'id': 'sankheda-woodwork',
        'name': 'Sankheda Woodwork',
        'region': 'Gujarat',
        'author': 'community-archive',
        'isAdopted': False,
        'steps': [
            'Select seasoned teak wood (Tectona grandis) for structural stability.',
            'Turn the wood on a traditional lathe to shape pillars, legs, and spindles.',
            'Smooth the surface using sand-paper and apply a base coat of zinc oxide paste.',
            'Paint intricate floral and geometric motifs using local natural mineral colors.',
            'Apply layers of high-grade organic lac resin while spinning on the lathe to generate heat and melt the glaze into the wood.'
        ],
        'proposedContributions': [
            {
                'id': 'pc-1',
                'text': 'Add a secondary curing step of 72 hours in a humidity-controlled chamber to prevent teak splitting during dry seasons.',
                'status': 'pending',
                'author': 'craft-guardian-42'
            },
            {
                'id': 'pc-2',
                'text': 'Use Kevda (screwpine) leaf extract polish for a faint traditional fragrance and natural anti-termite glaze.',
                'status': 'pending',
                'author': 'regional-preservator'
            }
        ],
        'scribeChat': [
            {
                'id': 'sc-1',
                'sender': 'scribe',
                'text': 'Namaste! I am your AI Cultural Scribe. I assist you in detailing and formalizing the exact steps of Sankheda Woodwork. What detail should we elaborate on today?'
            }
        ]
    },
    {
        'id': 'bidriware',
        'name': 'Bidriware Metal Inlay',
        'region': 'Karnataka',
        'author': 'community-archive',
        'isAdopted': False,
        'steps': [
            'Cast the vessel using a zinc and copper alloy (1:16 ratio) to achieve a deep leaden luster.',
            'File and smooth the cast vessel using steel buffers and natural abrasive powder.',
            'Engrave delicate floral motifs onto the alloy surface using a steel stylus.',
            'Hammer fine pure silver wire (or sheet gold) into the engraved grooves.',
            'Heat the vessel and apply soil from the Bidar Fort mixed with ammonium chloride to darken the alloy body while leaving the silver brilliant.'
        ],
        'proposedContributions': [
            {
                'id': 'pc-3',
                'text': 'Verify metal heating temperature (between 140°C and 160°C) prior to ammonium chloride paste application to ensure absolute dark oxidation bonding.',
                'status': 'pending',
                'author': 'metal-alchemist'
            }
        ],
        'scribeChat': [
            {
                'id': 'sc-1',
                'sender': 'scribe',
                'text': 'Pranam! I am here to help you document the magical metal alchemy of Bidriware. Ask me anything or describe a step to explore chemical ratios.'
            }
        ]
    }
]

# --- Static File Routing ---

@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

# --- API Endpoints ---

@app.route('/api/collections', methods=['GET'])
def get_collections():
    return jsonify(collections)

@app.route('/api/collections', methods=['POST'])
def create_collection():
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    region = data.get('region', '').strip()
    steps_raw = data.get('steps', '')

    if not name or not region or not steps_raw:
        return jsonify({'error': 'Name, region, and steps are required'}), 400

    # Parse steps from string/list
    if isinstance(steps_raw, list):
        steps = [s.strip() for s in steps_raw if s.strip()]
    else:
        steps = [s.strip() for s in steps_raw.split('\n') if s.strip()]

    if not steps:
        return jsonify({'error': 'At least one step is required'}), 400

    collection_id = name.lower().replace(' ', '-')
    
    # Check duplicates
    if any(c['id'] == collection_id for c in collections):
        return jsonify({'error': 'A collection with this name already exists'}), 400

    new_collection = {
        'id': collection_id,
        'name': name,
        'region': region,
        'author': 'community-archive',
        'isAdopted': False,
        'steps': steps,
        'proposedContributions': [
            {
                'id': 'pc-init-1',
                'text': 'Apply organic varnish oil coat to protect fibers from humidity changes.',
                'status': 'pending',
                'author': 'heritage-expert'
            }
        ],
        'scribeChat': [
            {
                'id': 'sc-init',
                'sender': 'scribe',
                'text': f'Welcome! Let us co-write the archive for "{name}". I will help you detail material formulas, tools, and historical context.'
            }
        ]
    }

    collections.append(new_collection)
    return jsonify(new_collection), 201

@app.route('/api/collections/<cid>/adopt', methods=['POST'])
def adopt_craft(cid):
    for c in collections:
        if c['id'] == cid:
            if c['isAdopted']:
                return jsonify({'error': 'Craft already adopted'}), 400
            
            c['isAdopted'] = True
            c['author'] = 'artisan-you'
            return jsonify(c)
            
    return jsonify({'error': 'Collection not found'}), 404

@app.route('/api/collections/<cid>/contribute', methods=['POST'])
def add_contribution(cid):
    data = request.get_json() or {}
    text = data.get('text', '').strip()

    if not text:
        return jsonify({'error': 'Contribution text is required'}), 400

    for c in collections:
        if c['id'] == cid:
            new_contribution = {
                'id': f'pc-{int(time.time() * 1000)}',
                'text': text,
                'status': 'pending',
                'author': 'community-artisan' if c['isAdopted'] else 'craft-expert'
            }
            c['proposedContributions'].append(new_contribution)
            return jsonify(new_contribution), 201

    return jsonify({'error': 'Collection not found'}), 404

@app.route('/api/collections/<cid>/weave', methods=['POST'])
def weave_contribution(cid):
    data = request.get_json() or {}
    contribution_id = data.get('contributionId')

    if not contribution_id:
        return jsonify({'error': 'contributionId is required'}), 400

    for c in collections:
        if c['id'] == cid:
            contribution = next((pc for pc in c['proposedContributions'] if pc['id'] == contribution_id), None)
            if not contribution:
                return jsonify({'error': 'Contribution not found'}), 404

            # Merge steps
            c['steps'].append(contribution['text'])
            contribution['status'] = 'approved'
            return jsonify(c)

    return jsonify({'error': 'Collection not found'}), 404

@app.route('/api/collections/<cid>/scribe', methods=['POST'])
def scribe_chat(cid):
    data = request.get_json() or {}
    text = data.get('text', '').strip()

    if not text:
        return jsonify({'error': 'Message text is required'}), 400

    for c in collections:
        if c['id'] == cid:
            # Append user message
            user_msg = {
                'id': f'sc-user-{int(time.time() * 1000)}',
                'sender': 'user',
                'text': text
            }
            c['scribeChat'].append(user_msg)

            
            
            
            # Generate Scribe response

            response_text = ''
            env_vars = dotenv_values(".env")
            gemini_api_key = env_vars.get('GEMINI_API_KEY') or os.environ.get('GEMINI_API_KEY')
            if gemini_api_key:
                import requests
                
                # Build valid contents history array
                # Mapping 'user' -> 'user' and 'scribe' -> 'model'
                api_contents = []
                for msg in c['scribeChat']:
                    # Ensure we map our roles to what the API strictly accepts
                    role = 'user' if msg['sender'] == 'user' else 'model'
                    api_contents.append({
                        'role': role,
                        'parts': [{'text': msg['text']}]
                    })
                
                # Use the stable production endpoint
                url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
                
                headers = {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': gemini_api_key
                }
                
                payload = {
                    "systemInstruction": {
                        "parts": [{"text": (
                            "You are the Aitihya AI Cultural Scribe, a premium assistant dedicated to "
                            "preserving India's cultural memory and traditional crafts. You help master "
                            "artisans, historians, and local guilds detail, refine, and formalize the exact "
                            "technical steps, material formulas, tools, and historical context of traditional "
                            "Indian crafts (such as Sankheda Woodwork or Bidriware Metal Inlay). "
                            "Keep your response helpful, concise, culturally respectful, and technically precise, "
                            "focusing on authentic terminology and metrics. Avoid markdown formatting inside the "
                            "response except simple spacing or bullet points, keeping it natural for a chat widget."
                        )}]
                    },
                    "contents": api_contents
                }
                
                try:
                    res = requests.post(url, headers=headers, json=payload, timeout=10)
                    res.raise_for_status()
                    res_data = res.json()
                    response_text = res_data['candidates'][0]['content']['parts'][0]['text'].strip()
                except Exception as e:
                    print(f"Gemini API Error details: {str(e)}")
                    if 'res' in locals() and res:
                        print(f"Server response body: {res.text}")

            # Fallback data if API key fails or errors out
            if not response_text:
                question_input = text.lower()
                if 'lac' in question_input or 'resin' in question_input or 'glaze' in question_input:
                    response_text = 'Fascinating. To archive this lacquer formulation accurately, could you clarify the exact ratio of natural tree resin to zinc oxide used in the paste? Also, does high humidity during monsoon affect the glaze curing duration?'
                elif 'wood' in question_input or 'teak' in question_input or 'material' in question_input:
                    response_text = 'An important material metric. Could you specify the moisture percentage target when seasoning this wood? Traditionally, is it dried in sand-pits or shade-cured for three seasons?'
                elif 'tool' in question_input or 'chisel' in question_input or 'lathe' in question_input:
                    response_text = 'Chisels dictate the design language. Do you use diamond-tipped steel alloys, or hand-forged carbon chisels passed down through generations? What are their local names?'
                elif 'color' in question_input or 'dye' in question_input or 'pigment' in question_input:
                    response_text = 'Natural colors carry deep local history. Could you specify what binding medium (e.g., gum arabic, seedlac oil) you mix with the mineral powders to keep motifs from running?'
                else:
                    response_text = 'A vital detail! To preserve this precisely, could you clarify the material metrics or historical context? Specifically, what step-by-step checks do you perform to ensure the craftsmanship remains durable under wear?'

            scribe_msg = {
                'id': f'sc-scribe-{int(time.time() * 1000)}',
                'sender': 'scribe',
                'text': response_text
            }
            c['scribeChat'].append(scribe_msg)
            return jsonify({'user': user_msg, 'scribe': scribe_msg})

    return jsonify({'error': 'Collection not found'}), 404

@app.route('/api/seed', methods=['POST'])
def seed_data():
    global collections
    collections = [dict(c) for c in DEMO_COLLECTIONS]
    # Deep copy to ensure fresh state references
    for c in collections:
        c['steps'] = list(c['steps'])
        c['proposedContributions'] = [dict(pc) for pc in c['proposedContributions']]
        c['scribeChat'] = [dict(sc) for sc in c['scribeChat']]
    return jsonify(collections)

if __name__ == '__main__':
    # Make sure static directory exists
    if not os.path.exists('static'):
        os.makedirs('static')
    app.run(debug=True, port=5000)

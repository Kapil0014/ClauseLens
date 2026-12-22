# ClauseLens
Inspect the exact policy passage behind an answer. The browser runs extractive retrieval. The local API adds PDF text extraction and optional retrieval-augmented generation via Ollama. No model download is required for extractive mode.

## Demo in 90 seconds
Ask about damaged items, click Pet policy, then open Evaluation. Select “Is parking free?” to demonstrate an unsupported match. Explain why the shared word free causes a false positive. Paste a short policy and ask about a specific clause. In local mode, upload a text PDF and inspect the page label. Use non-sensitive samples.

## Method
The JavaScript engine builds five features per query and passage using token coverage, binary cosine similarity, title coverage, character trigram similarity and capped overlap count. Python fits a class-balanced logistic regression on 230 pairs from 15 fictional workplace policies, including five hard negatives. The same JS features are called from training and serving to avoid drift. The top passage must clear 0.55 relevance and 0.5 token coverage. The ranker scores each pair independently. Scores are not calibrated.

Evaluation on a separate fictional retail policy includes 20 supported and 8 unsupported questions. All 20 supported queries returned their expected source. Six of eight unsupported queries abstained. Inspect dist/report.json. This tiny English benchmark has substantial lexical overlap and one target per question. It does not measure generated answer quality. Long texts are truncated to 80,000 characters and 250 passages. Scans need OCR separately. Duplicate or contradictory policies require human inspection.

## Local API
POST /pdf takes raw PDF bytes up to 4 MB and 50 pages. POST /ask takes JSON such as
```json
{"question":"What is the refund period?","text":"Refunds | The refund period is 14 days.","generate":false}
```
For generation on a native install, run a local Ollama service with qwen2.5:3b available, or set LOCAL_MODEL to your installed model name. The API requests structured JSON from loopback port 11434 and requires the quoted evidence to occur verbatim. A matching quote cannot prove the summary is true. Failures fall back to the original passage. The tests mock local generation. Docker loopback cannot reach a host model by default. Keep this demo local. The file parser is intended for trusted documents only. Production deployment would need authentication, isolated parsing, resource limits and data access controls.

## Personal extension
Write a second benchmark with 20 adversarial negatives and paraphrases. Tune on a separate development split. Compare false acceptance against answer coverage before changing the cutoff.

## Run from this folder
Install Python 3.12 and Node.js 22+. Create and activate a fresh Python virtual environment. The included model is ready to use.
```
python -m pip install -r requirements.txt
python -m uvicorn api:app --host 127.0.0.1 --port 8000
```
Visit http://127.0.0.1:8000 and /docs for the API. Use port 8001 if 8000 is occupied. For the browser-only build use python -m http.server 8080 --directory dist and open http://127.0.0.1:8080.

### Reproduce and test
```
python train.py
node test.cjs
python test.py
```
For a container build run docker build -t portfolio-demo . followed by docker run --rm -p 127.0.0.1:8000:8000 portfolio-demo. The GitHub Actions file runs the same training and checks on push. The download archive is excluded from itself. Run python package_source.py to regenerate it after editing.

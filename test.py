from fastapi.testclient import TestClient
from unittest.mock import patch
import json,io
from api import app
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject,NameObject,DictionaryObject
client=TestClient(app)
q=dict(question='How much is shipping?',text='Shipping | Standard shipping costs 50 rupees.',generate=True)
assert client.post('/ask',json={}).status_code==422
with patch('api.httpx.post') as mock:
    for quote,ok in [('Invented policy claim',False),('Standard shipping costs 50 rupees.',True)]:
        mock.return_value.json.return_value={'response':json.dumps(dict(answer='50 rupees',quote=quote))}
        result=client.post('/ask',json=q).json()
        assert result['source']==1 and bool(result['generated'])==ok
    q['question']='Where is the museum?'
    assert not client.post('/ask',json=q).json()['source']
    assert mock.call_count==2
assert client.post('/pdf',content=b'bad').status_code==422
w=PdfWriter()
page=w.add_blank_page(width=300,height=300)
N=NameObject
font=DictionaryObject({N('/Type'):N('/Font'),N('/Subtype'):N('/Type1'),N('/BaseFont'):N('/Helvetica')})
page[N('/Resources')]=DictionaryObject({N('/Font'):DictionaryObject({N('/F1'):font})})
s=DecodedStreamObject()
s.set_data(b'BT /F1 12 Tf 20 250 Td (Free shipping) Tj ET')
page[N('/Contents')]=s
buf=io.BytesIO()
w.write(buf)
assert 'Free shipping' in client.post('/pdf',content=buf.getvalue()).json()['text']
print('PDF, citations, fallback and input checks passed')

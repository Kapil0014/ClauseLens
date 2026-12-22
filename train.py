"""Fit relevance weights on unrelated fictional workplace policies."""
from sklearn.linear_model import LogisticRegression
import json,subprocess
from pathlib import Path

pairs=[
('How much is the meal allowance','Meal allowance | The daily meal allowance is 500 rupees.'),
('Where to book a meeting room','Meeting rooms | Book a meeting room on the team calendar.'),
('How do I replace a laptop','Hardware | Replace a broken laptop through IT.'),
('Can I work remotely','Remote work | Employees may work remotely on Fridays.'),
('Travel reimbursement deadline','Travel | Submit reimbursement claims within 30 days.'),
('Who approves vacation','Leave | A manager approves vacation requests.'),
('How many sick days','Sick leave | Staff have ten paid sick days per calendar year.'),
('Is bicycle parking available','Transport | Bicycle parking is available near reception.'),
('Is training paid','Training | Courses qualify for a learning budget.'),
('What is the visitor process','Visitors | Guests sign a log at reception.'),
('Where to find payslips','Payroll | Find your payslip in the portal.'),
('Who can use the gym','Gym | Permanent staff have access.'),
('Is there a relocation benefit','Relocation | Moving costs are reimbursed.'),
('How to order a new monitor','Hardware | Request a monitor using the IT desk.'),
('How do I submit expenses','Expenses | Use the mobile app to submit a claim.')]
examples=[(q,d,int(i==j)) for i,(q,_) in enumerate(pairs) for j,(_,d) in enumerate(pairs)]
examples += [(q,d,0) for q,d in [('Is meal delivery supported',pairs[0][1]),('gym trainer salary',pairs[11][1]),('laptop insurance amount',pairs[2][1]),('vacation cash bonus',pairs[5][1]),('work visa cost',pairs[3][1])]]
raw=subprocess.check_output(['node','worker.cjs'],input=json.dumps(dict(pairs=[e[:2] for e in examples])).encode())
clf=LogisticRegression(C=10,class_weight='balanced').fit(json.loads(raw),[e[2] for e in examples])
Path('dist/model.json').write_text(json.dumps(dict(w=clf.coef_[0].tolist(),b=clf.intercept_[0],cutoff=.55)))
Path('dist/policies.txt').write_text(Path('policies.txt').read_text())

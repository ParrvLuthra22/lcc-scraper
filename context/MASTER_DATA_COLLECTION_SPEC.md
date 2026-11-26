# **LCC Opportunity Tracker — Master Data Collection Specification**

The company example changes how I would design the dataset.

A 40-person company that has raised $20 million, has strong engineering leadership, and gives interns ownership of production systems could be a better opportunity than a 5,000-person company offering repetitive work.

But a 40-person company with no funding, no experienced technical team, and an unpaid internship with no mentorship could be a poor opportunity.

**Company size and funding are not direct measures of resume value. They are signals that need to be interpreted alongside the actual role, team, mentorship, company stability, and learning potential.**

The same applies to large companies. A prestigious employer does not automatically provide a good internship, and a small company does not automatically provide a bad one.

For LCC, I would collect enough data to eventually answer:

- Is this company credible and worth considering?
- Is it financially and operationally stable enough for the opportunity?
- Will the student work on meaningful projects?
- Will the student have access to experienced people?
- Does the role provide valuable skills and demonstrable experience?
- Is the company growing, hiring, or potentially struggling?
- Does this opportunity align with the student's career goals?
- Is the opportunity still available, and can the student actually apply?

Your responsibility is to collect the evidence. The recommendation and scoring logic can be built later.

# **1. The complete data model**

I recommend organizing the collection system into nine data domains.

01

**Opportunity identity**

Job identity, title, role, employment type, source identifiers

02

**Job description and requirements**

Full JD, responsibilities, skills, eligibility, experience

03

**Compensation and conditions**

Salary, stipend, benefits, work mode, relocation

04

**Deadlines and lifecycle**

Publication, application deadlines, changes, closure, reposting

05

**Company intelligence**

Size, funding, growth, business, credibility, stability

06

**Role and team quality**

Mentorship, team size, ownership, projects, learning potential

07

**Platform and source metadata**

Source identity, extraction details, access permissions, provenance

08

**Historical snapshots**

What was true at each point in time

09

**Data quality and relationships**

Duplicates, confidence, missing fields, source conflicts

The schema should support jobs, internships, graduate programs, hackathons, and other opportunities. Not every field will apply to every opportunity.

I would keep the original source records separate from the normalized records and company intelligence. This avoids losing information when the same company or job appears on multiple platforms.

# **2. Company information — the most important addition**

I would create a dedicated company intelligence dataset, not simply add a few company fields to the job table.

One company may have hundreds of jobs across different locations and teams. Its funding, size, and business information should not have to be independently scraped for every job.

## **A. Company identity and basic information**

These fields establish which organization is actually hiring.

| Field                       | Description                                                           |
| --------------------------- | --------------------------------------------------------------------- |
| `company_id`                | LCC's internal canonical company ID                                   |
| `company_name_raw`          | Exact name published by the source                                    |
| `company_name_normalized`   | Standardized company name                                             |
| `legal_entity_name`         | Legal company name, if available                                      |
| `brand_name`                | Operating brand                                                       |
| `parent_company_id`         | Parent organization                                                   |
| `subsidiary_ids`            | Related subsidiaries                                                  |
| `company_website`           | Official website                                                      |
| `company_domain`            | Normalized primary domain                                             |
| `company_linkedin_url`      | Official company LinkedIn page, where permitted                       |
| `company_career_page_url`   | Official career page                                                  |
| `company_description_raw`   | Original published description                                        |
| `company_description_clean` | Cleaned description                                                   |
| `industry`                  | Industry classification                                               |
| `sub_industry`              | More specific industry                                                |
| `business_model`            | B2B, B2C, B2B2C, marketplace, etc.                                    |
| `products_and_services`     | Products and services                                                 |
| `founded_year`              | Founding year                                                         |
| `headquarters_location`     | Headquarters                                                          |
| `operating_countries`       | Countries in which it operates                                        |
| `company_status`            | Active, acquired, inactive, unknown                                   |
| `company_identifiers`       | Domain, source IDs, official registration identifiers where available |

### **Important identity problem**

Suppose the following names appear:

- ABC Technologies
- ABC Tech Pvt. Ltd.
- ABC Technologies India
- ABC Technologies, a subsidiary of XYZ Group

You need to determine whether they represent the same legal entity, brand, parent company, or separate employers.

Do not merge companies based on similar names alone.

A useful relationship model is:

`Company → Legal entity → Brand → Parent organization`

The same applies to a company that has changed its name after a funding round or acquisition.

## **B. Company size and workforce information**

This is where your example becomes important.

I would collect more than just `employee_count`.

| Field                           | Description                                   |
| ------------------------------- | --------------------------------------------- |
| `employee_count_min`            | Lower bound of reported workforce             |
| `employee_count_max`            | Upper bound                                   |
| `employee_count_exact`          | Exact number, only when reliably available    |
| `employee_count_reported`       | Original text, such as "11–50 employees"      |
| `employee_count_source`         | Where the number came from                    |
| `employee_count_observed_at`    | When LCC observed it                          |
| `employee_count_as_of`          | Date the reported number refers to            |
| `employee_count_type`           | Global, India-only, or specific entity        |
| `employee_growth_6m`            | Reported or calculated growth over six months |
| `employee_growth_12m`           | Reported or calculated growth over 12 months  |
| `employee_growth_24m`           | Reported or calculated growth over 24 months  |
| `engineering_headcount`         | Engineering workforce, if available           |
| `engineering_headcount_range`   | Range if exact count is unavailable           |
| `intern_headcount`              | Number of interns, if disclosed               |
| `intern_to_employee_conversion` | Conversion rate, only if reliably reported    |

For a company with an estimated workforce of 35–50, store the range rather than inventing an exact count.

### **Workforce nuance**

A company can have:

- 50 employees globally but only 5 in India.
- 500 employees globally but only 10 engineers.
- 30 employees and a large engineering team.
- 200 employees, but the student is placed in a two-person team.

These are different situations.

For resume value, the relevant information may be the size and composition of the student's actual team, not the overall company workforce.

**I would explicitly distinguish company-wide headcount from team-level headcount.**

## **C. Funding, financial backing, and investment information**

This is essential for identifying promising early-stage companies.

I would collect the complete funding history rather than just a single funding number.

| Field                     | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `funding_status`          | Bootstrapped, venture-backed, publicly listed, unknown |
| `total_funding_usd`       | Total reported funding                                 |
| `total_funding_original`  | Amount in the original currency                        |
| `total_funding_currency`  | Original currency                                      |
| `funding_as_of`           | Date the total funding refers to                       |
| `latest_funding_amount`   | Most recent reported round                             |
| `latest_funding_currency` | Currency                                               |
| `latest_funding_date`     | Date of the round                                      |
| `latest_funding_stage`    | Pre-seed, seed, Series A, etc.                         |
| `funding_rounds`          | Individual funding events                              |
| `investors`               | Investors associated with each round                   |
| `lead_investor`           | Lead investor, if disclosed                            |
| `funding_type`            | Equity, debt, grant, convertible note, etc.            |
| `valuation`               | Reported valuation, if available                       |
| `valuation_as_of`         | Date of valuation                                      |
| `revenue_reported`        | Reported revenue, where available                      |
| `profitability_status`    | Profitable, unprofitable, unknown                      |
| `financial_source`        | Source of the financial information                    |
| `financial_confidence`    | Confidence in the reported data                        |

### **Funding rounds should be separate records**

For example:

| Round    | Date | Amount | Stage    |
| -------- | ---- | ------ | -------- |
| Seed     | 2022 | $1M    | Seed     |
| Series A | 2024 | $8M    | Series A |
| Series B | 2026 | $20M   | Series B |

Store each round independently and derive total funding later.

Do not add together every reported funding amount if one source reports a total that already includes previous rounds.

Also distinguish:

- Funding raised by the company.
- Funding raised by the parent company.
- Funding raised by a different company with a similar name.
- Funding announced versus funding actually closed.
- Equity investment versus debt financing.

### **Why this matters for your example**

A small company with substantial funding may have:

- Better infrastructure.
- A more ambitious product.
- More resources to invest in employees.
- Access to experienced investors and advisors.
- Opportunities to work on challenging problems.

But funding does not establish that these conditions exist.

A company can raise $20 million and still have a poor internship program. A bootstrapped company can offer excellent mentorship and meaningful engineering work.

So collect funding as evidence, not as a final quality score.

## **D. Company growth, business maturity, and stability**

Funding and headcount should be complemented by business maturity signals.

| Field                             | Description                                           |
| --------------------------------- | ----------------------------------------------------- |
| `company_stage`                   | Idea, early-stage, growth-stage, mature, public, etc. |
| `revenue_range`                   | Reported revenue range                                |
| `revenue_growth`                  | Reported growth over a defined period                 |
| `customer_count`                  | Reported customer count                               |
| `customer_segments`               | Enterprise, SMB, consumers, government                |
| `major_customers`                 | Publicly disclosed customers                          |
| `product_launches`                | Major product launches and dates                      |
| `market_presence`                 | Countries or markets served                           |
| `acquisition_history`             | Acquisitions involving the company                    |
| `acquired_by`                     | Acquiring organization                                |
| `layoff_events`                   | Publicly reported layoffs                             |
| `layoff_date`                     | Date of the event                                     |
| `layoff_size`                     | Number or percentage affected, if disclosed           |
| `layoff_scope`                    | Company-wide or specific business unit                |
| `closure_or_restructuring_events` | Publicly reported business changes                    |
| `financial_distress_signals`      | Publicly documented relevant events                   |
| `company_growth_observed_at`      | Observation timestamp                                 |

These fields need careful source attribution.

For example, an employee count declining from 200 to 150 does not establish that a company conducted layoffs. The company may have changed its reporting scope, spun off a division, or used different data sources.

Similarly, a funding announcement is not proof of current financial stability.

### **Additional company context**

Where publicly available and relevant:

- Business model.
- Product maturity.
- Market segment.
- Company age.
- Geographic expansion.
- Hiring growth.
- Major partnerships.
- Publicly disclosed restructuring.
- Whether the company is independently owned or part of a larger group.

These can help future systems distinguish an early-stage company with genuine growth from one that is simply small.

## **E. Company reputation and credibility**

I would collect verifiable company credibility signals, but avoid turning online reputation into an unquestioned score.

| Field                          | Description                                      |
| ------------------------------ | ------------------------------------------------ |
| `official_registration_id`     | Verified registration identifier, where relevant |
| `registration_country`         | Country of registration                          |
| `official_registration_status` | Status from an authoritative registry            |
| `company_website_status`       | Whether the official site is reachable           |
| `public_contact_information`   | Official business contact information            |
| `public_announcements`         | Company announcements                            |
| `industry_recognition`         | Relevant awards or recognition                   |
| `public_controversies`         | Documented public events, if relevant            |
| `reputation_source`            | Source of each claim                             |
| `reputation_observed_at`       | When the information was collected               |

I would not scrape employee reviews and convert them directly into a company-quality score.

Reviews can be useful, but they are subjective, potentially biased, and often not representative of the actual team or internship.

If you later use reviews, retain the review's date, source, relevant context, and the fact that it is a subjective report.

# **3. Role and team quality — information that company-level data cannot provide**

This is the next major domain I would add.

A small, well-funded company is only potentially valuable if the student's actual role provides a good experience.

Collect these fields from the JD and other permitted public sources.

| Field                         | Description                                        |
| ----------------------------- | -------------------------------------------------- |
| `team_name`                   | Hiring team or department                          |
| `team_function`               | Engineering, product, data, research, etc.         |
| `team_size`                   | Reported team size                                 |
| `team_size_range`             | Range when exact number is unavailable             |
| `team_location`               | Team's location                                    |
| `manager_role`                | Manager's role or title, if published              |
| `mentor_available`            | Explicitly stated mentorship availability          |
| `mentorship_program`          | Formal mentorship program                          |
| `senior_engineer_presence`    | Whether experienced technical staff are reported   |
| `intern_team_size`            | Number of interns, if disclosed                    |
| `intern_manager_ratio`        | Intern-to-manager ratio, if disclosed              |
| `project_description`         | Actual project the student will work on            |
| `project_ownership`           | Whether the student is expected to own a project   |
| `production_exposure`         | Whether production systems are explicitly involved |
| `technical_decision_exposure` | Whether the role involves technical decisions      |
| `code_review_process`         | Published engineering practices                    |
| `learning_program`            | Training or learning opportunities                 |
| `career_development`          | Published career-development support               |
| `conversion_opportunity`      | PPO or full-time conversion opportunity            |
| `conversion_conditions`       | Exact conditions                                   |
| `role_scope_raw`              | Original wording describing responsibilities       |

### **One critical field: actual work versus title**

Consider these two roles:

**Role A:** AI Engineer Intern — mostly data labeling and manual testing.

**Role B:** Software Engineer Intern — building and deploying production ML infrastructure.

The titles suggest one thing, but the actual responsibilities suggest another.

The dataset should preserve the responsibilities and project scope so the future system can identify the difference.

# **4. Complete job and opportunity information**

This section consolidates the job-level data requirements into an implementable specification.

## **A. Job identity and classification**

| Field                   | Description                                        |
| ----------------------- | -------------------------------------------------- |
| `opportunity_id`        | Canonical LCC ID                                   |
| `source_opportunity_id` | Original source's ID                               |
| `original_title`        | Exact title                                        |
| `normalized_title`      | Standardized title                                 |
| `job_family`            | Software Engineering, Data Science, etc.           |
| `job_subfamily`         | Frontend, Backend, ML Engineering, etc.            |
| `opportunity_type`      | Job, internship, graduate program, hackathon, etc. |
| `employment_type`       | Full-time, part-time, contract, etc.               |
| `seniority_level`       | Intern, graduate, junior, mid-level, senior, etc.  |
| `organization_id`       | Canonical company ID                               |
| `hiring_entity_id`      | Actual hiring legal entity, if known               |
| `department`            | Department                                         |
| `team`                  | Team                                               |
| `requisition_id`        | Employer's requisition identifier                  |
| `original_job_url`      | Source listing                                     |
| `application_url`       | Application destination                            |
| `company_career_url`    | Employer's official career page                    |

## **B. Job description and responsibilities**

Collect:

- Complete original JD.
- Cleaned JD.
- Original HTML or structured payload, where permitted.
- Responsibilities.
- Required qualifications.
- Preferred qualifications.
- Technical skills.
- Non-technical skills.
- Tools and technologies.
- Domain knowledge.
- Project descriptions.
- Expected deliverables.
- Team description.
- Company description.
- Application instructions.
- Screening questions.
- Selection process.
- Benefits and perks.

For extracted requirements, preserve the exact evidence text and its location in the original description.

## **C. Skills and experience**

Collect:

- Every skill mention.
- Original skill wording.
- Normalized skill identifier.
- Skill category.
- Required/preferred status.
- Explicit/inferred status.
- Proficiency level.
- Years of experience.
- Skill relationships and alternatives.
- Evidence text.
- Extraction confidence.
- Source section.

Also collect:

- Minimum experience.
- Maximum experience.
- Relevant experience.
- Internship experience.
- Academic project experience.
- Leadership experience.
- Required certifications.
- Required coursework.
- Degree and stream requirements.

## **D. Eligibility**

Collect:

- Eligible degrees.
- Eligible streams.
- Graduation years.
- Minimum CGPA or percentage.
- Backlog restrictions.
- Student status.
- Age restrictions, if explicitly stated.
- Work authorization.
- Citizenship restrictions.
- Language requirements.
- Location restrictions.
- Availability requirements.
- Internship duration.
- Joining window.
- Other eligibility conditions.

Store the original eligibility wording separately from the structured interpretation.

## **E. Compensation and employment conditions**

Collect:

- Minimum salary.
- Maximum salary.
- Currency.
- Compensation period.
- Compensation type.
- Fixed versus variable components.
- CTC versus base salary.
- Bonus.
- Equity.
- Stipend.
- Benefits.
- Relocation allowance.
- Accommodation.
- Travel reimbursement.
- Insurance.
- Paid leave.
- Work hours.
- Work days.
- Employment duration.
- Contract conditions.
- Notice period, if applicable.

Use separate values for undisclosed, unknown, not applicable, and zero.

## **F. Location and work arrangement**

Collect:

- Original location text.
- Country.
- State.
- City.
- Office location.
- Remote, hybrid, or on-site.
- Remote eligibility scope.
- Relocation requirement.
- Relocation support.
- Travel requirements.
- Time zone.
- Work schedule.
- Geographic eligibility restrictions.

# **5. Deadlines and opportunity lifecycle**

This needs its own dedicated data model.

A single `deadline` field is insufficient because different sources and employers may publish different kinds of dates.

## **A. Deadline fields**

| Field                      | Description                                 |
| -------------------------- | ------------------------------------------- |
| `published_at`             | Source publication date                     |
| `source_updated_at`        | Last modification reported by source        |
| `application_deadline_raw` | Exact published deadline text               |
| `application_deadline_at`  | Normalized deadline timestamp               |
| `deadline_timezone`        | Time zone of the deadline                   |
| `deadline_precision`       | Exact time, date only, month only, etc.     |
| `deadline_type`            | Fixed, rolling, ongoing, estimated, unknown |
| `deadline_source`          | Where the deadline came from                |
| `deadline_confidence`      | Confidence in extraction                    |
| `first_seen_at`            | First observation by LCC                    |
| `last_seen_at`             | Last successful observation                 |
| `last_changed_at`          | Last meaningful change                      |
| `closed_at`                | Confirmed closure time                      |
| `reopened_at`              | Reopening time                              |
| `status`                   | Active, closed, expired, unknown, etc.      |

### **Important deadline edge cases**

The scraper must distinguish:

- Explicit deadline.
- Rolling applications.
- "Until filled."
- "Applications open now."
- No deadline disclosed.
- Deadline inferred from another field.
- Deadline that has passed.
- Listing removed without a confirmed closure.
- Deadline extended.
- Opportunity reopened.

For example, "Applications close November 30" does not specify a time zone or time of day.

Do not automatically interpret it as midnight UTC.

Preserve the exact wording and store a normalized value only when the interpretation is defensible.

## **B. Status history**

I would record each meaningful lifecycle event separately:

| Event                 | Example                    |
| --------------------- | -------------------------- |
| `published`           | First publication          |
| `updated`             | JD changed                 |
| `deadline_changed`    | Deadline extended          |
| `closed`              | Employer confirmed closure |
| `expired`             | Deadline passed            |
| `removed_from_source` | Listing no longer found    |
| `reopened`            | Applications resumed       |
| `reposted`            | New listing or requisition |

This allows the future system to distinguish an expired job from a temporarily unavailable page.

# **6. Platform and source information**

You also need a dataset about the platforms themselves.

This is separate from company intelligence.

A job may be listed on Internshala, LinkedIn, Unstop, or a company career page. The platform provides information about the listing, but it is not necessarily the employer.

For every source, collect:

| Field                         | Description                             |
| ----------------------------- | --------------------------------------- |
| `platform_id`                 | Internal platform ID                    |
| `platform_name`               | Internshala, LinkedIn, etc.             |
| `platform_type`               | Job board, ATS, career site, aggregator |
| `platform_website`            | Official website                        |
| `platform_country`            | Country of operation, where relevant    |
| `platform_description`        | Description of the platform             |
| `platform_access_method`      | API, feed, public page, etc.            |
| `access_permission_status`    | Approved, pending, restricted, unknown  |
| `access_permission_reference` | Agreement or permission record          |
| `terms_url`                   | Applicable terms                        |
| `robots_policy_url`           | Applicable robots policy                |
| `data_retention_restrictions` | Restrictions on stored data             |
| `redistribution_restrictions` | Restrictions on displaying data         |
| `attribution_requirements`    | Required source attribution             |
| `rate_limit`                  | Permitted request limits                |
| `refresh_policy`              | Permitted refresh frequency             |
| `last_policy_reviewed_at`     | Last review date                        |
| `connector_version`           | Connector implementation version        |
| `last_successful_fetch_at`    | Last successful fetch                   |
| `last_failed_fetch_at`        | Last failure                            |
| `last_error_code`             | Latest failure category                 |

### **Platform-specific metadata**

For each individual listing, also collect:

- Platform listing ID.
- Platform listing URL.
- Platform category.
- Platform-specific employment type.
- Platform-specific status.
- Platform publication date.
- Platform update date.
- Platform application URL.
- Platform's own company ID.
- Platform's own company profile URL.
- Platform's own deadline field.
- Platform-specific metadata that does not map to the canonical schema.

**Do not discard source-specific fields just because they do not fit the common schema.** Preserve them in a permitted source metadata field.

This will allow you to improve the normalization later without needing to recollect everything.

# **7. Source reliability and data quality**

This is the layer that determines whether the data can actually be trusted.

For each source record, collect:

| Field                   | Description                       |
| ----------------------- | --------------------------------- |
| `fetch_status`          | Success, failure, partial success |
| `fetch_timestamp`       | When the fetch occurred           |
| `http_status`           | HTTP response status              |
| `response_hash`         | Hash of the permitted response    |
| `content_hash`          | Hash of normalized content        |
| `extraction_status`     | Success, partial, failed          |
| `parser_version`        | Parser version                    |
| `schema_version`        | Schema version                    |
| `validation_status`     | Passed, failed, warning           |
| `validation_errors`     | Validation errors                 |
| `field_confidence`      | Field-level confidence            |
| `source_conflicts`      | Conflicting source values         |
| `duplicate_candidates`  | Potential duplicates              |
| `data_quality_score`    | Optional derived metric           |
| `quality_score_version` | Version of the scoring method     |

I would not make `data_quality_score` a required output of the scraper. It should be derived from measurable quality indicators and versioned.

For example, a record with a missing salary may still be high quality if the source simply does not disclose compensation.

A record with a fabricated salary inferred from another job should not be treated as high quality.

# **8. The most important company relationships**

I would model these relationships explicitly.

**Company**

Canonical organization identity

**Company snapshots**

Size, funding, growth, status

**Funding events**

Rounds, investors, dates

**Teams**

Function, size, location

**Company events**

Acquisitions, restructuring, growth

**Opportunities**

Each opportunity references the company and, when known, the specific team.

This is important because company-level information changes independently of job information.

For example, a company may raise a new funding round while a job remains unchanged.

The job should not need to be scraped again just because the company received funding.

# **9. How to prioritize company data collection**

Not all company information will be equally available or equally useful.

I would use the following priority tiers.

Tier 1 — Collect for every opportunity

Company identity, official website, industry, company size or size range, location, source provenance, publication date, job description, eligibility, compensation, application deadline, and application URL.

Tier 2 — High-value company intelligence

Funding history, funding stage, investors, workforce growth, engineering headcount, company maturity, product information, hiring activity, and team size.

Tier 3 — Enrichment

Revenue, customer count, profitability, mentorship program, project ownership, intern conversion rates, business stability, and other detailed company or team information.

The tiers indicate collection priority, not permission to collect. Every source still needs to be authorized for the intended use.

### **A key distinction for your scraper team**

If a field is not available from the job platform, it does not mean the field is impossible to obtain.

For example:

- Job description from a job board.
- Company size from an authorized company profile or public company source.
- Funding history from a permitted funding source.
- Official career page from the company website.
- Team information from the employer's own published materials.

You can build a company enrichment pipeline that uses multiple permitted sources.

But every enriched value must retain its source and observation date.

# **10. The exact dataset I would ask your team to produce**

I would organize the implementation around these entities:

| Entity                     | What it stores                                            |
| -------------------------- | --------------------------------------------------------- |
| `platforms`                | Platform identity, access permissions, restrictions       |
| `source_records`           | Original listing identifiers and source-specific metadata |
| `opportunities`            | Canonical job or internship identity                      |
| `opportunity_snapshots`    | Historical versions of the JD and structured fields       |
| `opportunity_events`       | Publication, updates, deadlines, closure, reopening       |
| `opportunity_skills`       | Skills, requirements, evidence, confidence                |
| `opportunity_eligibility`  | Education, graduation years, CGPA, restrictions           |
| `opportunity_compensation` | Salary, stipend, benefits, compensation details           |
| `companies`                | Canonical company identity                                |
| `company_snapshots`        | Historical size, funding, industry, growth, and status    |
| `funding_events`           | Individual funding rounds and investors                   |
| `company_events`           | Acquisitions, restructuring, layoffs, and other events    |
| `company_teams`            | Team identity, function, size, location                   |
| `company_sources`          | Sources supporting company information                    |
| `duplicate_candidates`     | Potential duplicate jobs or companies                     |
| `extraction_runs`          | Fetch, parser, validation, and error information          |

This is the structure I would use as the starting point for a data contract between the scraper team and the ML team.

## **11. How the company example should work in the future**

Suppose LCC has these three opportunities:

| Attribute  | Company A                | Company B          | Company C        |
| ---------- | ------------------------ | ------------------ | ---------------- |
| Employees  | 40                       | 40                 | 5,000            |
| Funding    | $20M                     | Undisclosed        | Public company   |
| Role       | ML Engineer Intern       | ML Engineer Intern | Software Intern  |
| Team       | 8 engineers              | 2 engineers        | 30 engineers     |
| Mentorship | Experienced ML lead      | Unknown            | Formal program   |
| Project    | Production ML deployment | Unknown            | Internal tooling |

Company A could be an excellent opportunity. Company B needs more information before we can judge it. Company C may offer excellent training, but the actual value depends on the project and team.

The data collection system should not automatically conclude that Company A is better than Company C.

Instead, it should make the evidence available for future ranking and explainability.

For example, a future recommendation could explain:

- The company is a venture-backed startup with a small engineering team.
- The role involves production ML deployment.
- The team has experienced ML engineers.
- The internship offers meaningful project ownership.

That is a much stronger recommendation than simply saying "This company has raised $20 million."

## **12. The fields I would make non-negotiable**

If you need to start implementing the schema immediately, I would prioritize these fields:

**For every job:**

- Original and normalized title.
- Company identity.
- Complete JD.
- Responsibilities.
- Required and preferred skills.
- Eligibility criteria.
- Experience requirements.
- Compensation and benefits.
- Location and work mode.
- Publication date.
- Application deadline.
- Application URL.
- Source ID and source URL.
- Current status.
- Historical snapshots.

**For every company:**

- Canonical company ID.
- Company name and official domain.
- Industry and business model.
- Employee count or range.
- Employee count source and observation date.
- Funding status.
- Funding history.
- Latest funding round and date.
- Investors.
- Company growth signals.
- Company maturity and status.
- Engineering headcount, where available.
- Team size and function, where available.
- Official company career page.
- Historical company snapshots.

**For every source:**

- Platform identity.
- Original listing ID.
- Source URL.
- Retrieval timestamp.
- Access permission status.
- Data retention and redistribution restrictions.
- Parser version.
- Extraction status.
- Field-level provenance.
- Validation results.

## **My final recommendation**

I would make the company intelligence dataset a first-class part of the LCC platform, alongside the opportunity dataset.

However, I would not build a single company score now. A company score would encode assumptions about funding, size, reputation, and career value before you have enough evidence to justify those weights.

Instead, collect the underlying facts and preserve their provenance.

The next engineering deliverable should be a **versioned data dictionary** containing every field above, with its data type, required/optional status, source, extraction method, validation rules, and examples.

That is the document your scraper team should implement against. It will let the ML team later build recommendations, company quality assessments, and hiring outcome models without requiring you to redesign the collection system or scrape everything again.
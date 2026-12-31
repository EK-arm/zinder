
# Domain	Method & Path	Params / Body	Purpose
* Auth	POST /auth/login	Body: { personalNumber, password }	Validates Malshab or Recruiter login and returns AppUser
	POST /auth/signup	Body: Omit<Malshab, 'id' | 'role'>	Registers a new Malshab and returns the created user
* Users	GET /malshabim/:id	Path: id (malshabId)	Fetches a single Malshab profile
	PATCH /malshabim/:id	Path: id, Body: partial Malshab	Updates Malshab profile fields
	GET /recruiters	—	Fetches all Recruiters (for the Create Job assignment checkboxes)
	GET /recruiters/:id	Path: id (recruiterId)	Fetches a single Recruiter
* Jobs	GET /jobs	Query (optional): ?recruiterId=... or ?unseenForMalshabId=...	Returns all jobs, OR only assigned jobs for a recruiter, OR only unseen jobs for a malshab
	POST /jobs	Body: Job fields + assignedRecruiterIds	Creates a new unit and inserts rows into job_assignments
	POST /jobs/:jobId/assignments	Path: jobId, Body: { recruiterId }	Assigns an additional recruiter to an existing unit
* Swipes & Likes	POST /jobs/:jobId/like	Path: jobId, Body: { malshabId }	Swipes right (inserts into job_likes with rank = count + 1)
	POST /jobs/:jobId/pass	Path: jobId, Body: { malshabId }	Swipes left (inserts into job_passes)
	GET /malshabim/:malshabId/likes	Path: malshabId	Returns liked jobs for that Malshab sorted by rank
	PATCH /malshabim/:malshabId/likes/rank	Path: malshabId, Body: { jobId, direction: 'up' | 'down' }	Swaps rank order and normalizes 1..N
	DELETE /malshabim/:malshabId/likes/:jobId	Path: malshabId, jobId	Unlikes a job and normalizes remaining ranks 1..N
* Recruiter View	GET /jobs/:jobId/applicants	Path: jobId	Returns all Malshabim who liked jobId, sorted by rank

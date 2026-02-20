import React, { useState, useEffect } from 'react';
import './App.css'; // You can use basic CSS here

function App() {
  // State for fetching data
  const [studentId, setStudentId] = useState('');
  const [reportCard, setReportCard] = useState([]);
  const [subjects, setSubjects] = useState([]);
  
  // State for the "Add Grade" form
  const [newScore, setNewScore] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  // 1. On Load: Fetch Subjects for the Dropdown
  useEffect(() => {
    fetch('http://localhost:3001/api/subjects') // Hit NODE, not .NET directly
      .then(res => res.json())
      .then(data => setSubjects(data))
      .catch(err => console.error("Error fetching subjects:", err));
  }, []);

  // 2. Function: Get Report Card
  const fetchReportCard = () => {
    if(!studentId) return;
    
    fetch(`http://localhost:3001/api/grades/${studentId}`)
      .then(res => res.json())
      .then(data => setReportCard(data))
      .catch(err => console.error("Error fetching grades:", err));
  };

  // 3. Function: Add New Grade (DEBUG VERSION)
  const handleAddGrade = async (e) => {
    e.preventDefault();

    // --- VALIDATION START ---
    if (!studentId) {
      alert("⚠️ Error: Please enter a Student ID in the 'Find Student' box first.");
      return;
    }
    if (!selectedSubject) {
      alert("⚠️ Error: Please select a subject.");
      return;
    }
    if (!newScore) {
      alert("⚠️ Error: Please enter a score.");
      return;
    }
    // --- VALIDATION END ---
    
    // Prepare the data
    // We use Number() to ensure they are integers, not strings
    const payload = {
      studentId: Number(studentId),
      subjectId: Number(selectedSubject),
      score: Number(newScore)
    };

    console.log("Sending Data:", payload); // Look at your browser console (F12) to see this!

    try {
      const res = await fetch('http://localhost:3001/api/grades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Parse the response text to see the specific error message from the server
      const responseData = await res.json();

      if (res.ok) {
        alert('✅ Grade Added Successfully!');
        fetchReportCard(); // Refresh list
        setNewScore('');   // Clear input
      } else {
        // Show the actual error from the server
        console.error("Server Error:", responseData);
        alert(`❌ Failed: ${responseData.error || 'Check console for details'}`);
      }
    } catch (err) {
      console.error("Network Error:", err);
      alert("❌ Network Error: Is the Node backend running on port 3001?");
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>🎓 Student Report Card System</h1>

      {/* --- SECTION 1: SEARCH --- */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd' }}>
        <h3>1. Find Student</h3>
        <input 
          type="number" 
          placeholder="Enter Student ID (e.g., 1)" 
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
        />
        <button onClick={fetchReportCard} style={{ marginLeft: '10px' }}>
          Get Report Card
        </button>
      </div>

      {/* --- SECTION 2: DISPLAY DATA (Combined Tables) --- */}
      {reportCard.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          
          {/* NEW: Student Name Header */}
          {/* We take the name from the FIRST grade because they all belong to the same student */}
          <div style={{ 
              background: '#e0f7fa', 
              padding: '15px', 
              marginBottom: '10px', 
              borderRadius: '5px',
              borderLeft: '5px solid #006064'
            }}>
            <h2 style={{ margin: 0, color: '#006064' }}>
            Report For: {reportCard[0].student ? reportCard[0].student.name : 'Unknown'}
            </h2>
            <p style={{ margin: '5px 0 0 0' }}>
              Grade Level: {reportCard[0].student ? reportCard[0].student.gradeLevel : 'N/A'}
            </p>
          </div>

          {/* Existing Table */}
          <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f4f4f4', textAlign: 'left' }}>
                <th>Subject</th>
                <th>Score</th>
                <th>Result</th> {/* Added a fun extra column */}
              </tr>
            </thead>
            <tbody>
              {reportCard.map((item) => (
                <tr key={item.id}>
                  <td>
                    {/* Accessing Nested Data: Grade -> Subject -> Name */}
                    {item.subject ? item.subject.name : 'Unknown Subject'}
                  </td>
                  
                  <td style={{ fontWeight: 'bold', color: item.score < 35 ? 'red' : 'black' }}>
                    {item.score}
                  </td>
                  
                  {/* Simple Logic in UI */}
                  <td>
                    {item.score >= 35 ? '✅ Pass' : '❌ Fail'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Show message if searched but no data found */}
      {studentId && reportCard.length === 0 && (
        <p style={{ color: 'gray', fontStyle: 'italic' }}>
          No grades found for this student ID (or student does not exist).
        </p>
      )}

      {/* --- SECTION 3: ADD NEW DATA --- */}
      <div style={{ marginTop: '30px', padding: '15px', background: '#f9f9f9', border: '1px solid #ddd' }}>
        <h3>2. Add New Grade</h3>
        <form onSubmit={handleAddGrade}>
          <select 
            value={selectedSubject} 
            onChange={(e) => setSelectedSubject(e.target.value)}
            required
          >
            <option value="">-- Select Subject --</option>
            {subjects.map(sub => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>

          <input 
            type="number" 
            placeholder="Score (0-100)" 
            value={newScore} 
            onChange={(e) => setNewScore(e.target.value)}
            style={{ marginLeft: '10px' }}
            required
          />

          <button type="submit" style={{ marginLeft: '10px', background: 'green', color: 'white' }}>
            Submit Grade
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
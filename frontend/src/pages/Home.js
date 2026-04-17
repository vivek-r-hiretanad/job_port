import React,{useState} from 'react';
import JobList from '../components/JobList';
import ApplyForm from '../components/ApplyForm';

function Home({jobs,loading,error,searchTerm,onSearch,onApplied,apiBase}){
  const [selectedJob,setSelectedJob] = useState(null);
  const [showApplyForm,setShowApplyForm]=useState(false);
  const [filterType,setFilterType]=useState('');

  const handleSearchInput = (e) =>{
    onSearch(e.target.value);
  }

  const handleJobSelect =(job) =>{
    setSelectedJob(job);
  }

  const handleQuickApply = (job) => {
    setSelectedJob(job);
    setShowApplyForm(true);
  }
  
  const filteredJob =filterType ? jobs.filter(job => job.type === filterType) : jobs;
  const jobTypes = ['Full-time','Part-time','Contract','Intership'];

  return (
    <div>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Find Your Dream Job 🚀</h1>
        <p style={styles.heroSub}>
          Discover thousands of opportunities across India
        </p>

        <div style={styles.searchWrap}>
          <input 
          type='text'
          value={searchTerm}
          onChange={handleSearchInput}
          placeholder='Search any job title or comapany ...'
          style={styles.searchInput}
          />
          <button 
          className='btn btn-primary'
          onClick={()=>onSearch(searchTerm)}
          style={{borderRadius :'0 10px 10px 0' ,padding :'12px 24px'}}>
            🔍 Search
          </button>
          </div>
      </div>

     <div style={styles.filterBar}>
      <span style={{fontSize :'14px',color:'#6b7280',fontWeight:'500'}}>
        Filter by:
      </span>

      <button className={`btn ${filterType === '' ? 'btn-primary' : 'btn-secondary'}`} onClick={() =>setFilterType('')} style={{padding:'6px 14px',fontSize:'13px'}}>
        All
      </button>

      {jobTypes.map(type => (
        <button
        key={type}
        className={`btn ${filterType === type ?'btn-primary' : 'btn-secondary'}`}
        onClick={()=>setFilterType(type)}
        style={{padding:'6px 14px',fontSize:'13px'}}>
          {type}
        </button>
      ))}
     </div>

     <JobList 
     jobs={filteredJob}
     loading={loading}
     error={error}
     onSelectJob={handleJobSelect}
      onQuickApply={handleQuickApply}
     />

     {showApplyForm && selectedJob && (
      <ApplyForm
      job={selectedJob}
      apiBase={apiBase}
      onApplied={onApplied}
      onClose={()=>setShowApplyForm(false)}/>
     )}
    </div>
  ); 
}


const styles = {
  hero: {
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    borderRadius: '20px',
    padding: '48px 32px',
    textAlign: 'center',
    marginBottom: '24px',
    color: 'white'
  },
  heroTitle: { fontSize: '36px', fontWeight: '800', marginBottom: '8px' },
  heroSub:   { fontSize: '16px', opacity: 0.85, marginBottom: '28px' },
  searchWrap: {
    display: 'flex',
    maxWidth: '560px',
    margin: '0 auto'
  },
  searchInput: {
    flex: 1,
    padding: '12px 18px',
    fontSize: '15px',
    border: 'none',
    borderRadius: '10px 0 0 10px',
    outline: 'none'
  },
  filterBar: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap'
  }
};

export default Home;
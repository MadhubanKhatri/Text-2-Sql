import axios from 'axios';
import { useState } from 'react';
import '../App.css';

function FileUpload() {
    const [file, setFile] = useState(null);
    const [error, setError] = useState("");
    const [fileContent, setFileContent] = useState("");
    const [prompt, setPrompt] = useState("");
    const [generatedSQL, setGeneratedSQL] = useState([]);

    const onFileChange = e => {
      setFile(e.target.files[0]);
      setError("");
    };
    const onPromptChange = e => {
      const prompt_text = e.target.value;
      setPrompt(prompt_text);
      setError("");
    }
  const onSubmit = async () => {
    if (!file) {
      setError("Please select a file before clicking Upload.");
      return; // STOP execution
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/get_file_content/",
        formData
      );
      setFileContent(res.data.content_text);
      console.log(res.data.content_text);
    } catch (err) {
      console.error(err);
    }
  };

  const onSend = async () => {
    if(!prompt){
      setError("Please enter a prompt before clicking Send.");
      return;
    }
    console.log("Prompt:", prompt);
    // const demo_data = [
    //                   {django_orm: 'Employee.objects.all()', sql: 'SELECT * FROM Employee;'},
    //                   {django_orm: 'Department.objects.all()', sql: 'SELECT * FROM Department;'},
    //                   {django_orm: 'Salary.objects.all()', sql: 'SELECT * FROM Salary;'}
    //                 ];
    // console.log("Demo Data:", demo_data);
    // setGeneratedSQL(demo_data);
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/generate/",
        {"prompt": prompt, "file_content": fileContent}
      );
      setGeneratedSQL(JSON.parse(res.data["generated_sql"]));
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <div className='container d-flex flex-column align-items-center mt-4'>
        <h2>Text to SQL</h2>
  
        {
          error && (<div className="alert alert-danger alert-dismissible fade show" role="alert">
                      <strong>{error}</strong>
                      <button type="button" className="btn-close" onClick={()=>setError("")} data-bs-dismiss="alert" aria-label="Close"></button>
                  </div>)
        }
        

        <div className="input-group w-50">
          <input type="file" className="form-control" onChange={onFileChange} id="inputGroupFile04" aria-describedby="inputGroupFileAddon04" aria-label="Upload"/>
          <button className="btn btn-primary" onClick={onSubmit} type="button" id="inputGroupFileAddon04">
            Upload
          </button>
        </div>

        <br/>

        <div className="input-group w-50">
          <textarea className="form-control"
           style={{ width: "100px" }}
           aria-label="With textarea" 
           rows={10} 
           value={fileContent}
           readOnly
           placeholder="File content will appear here..."           
          >

           </textarea>
        </div>

        <br/><br/>

        <div className="input-group mb-3 w-50">
          <input type="text"
           className="form-control"
           value={prompt}
           onChange={(e)=>onPromptChange(e)} 
           placeholder="Write your prompt here..." 
           aria-describedby="basic-addon1"
           />
          <button className="btn btn-primary" type="submit"  onClick={onSend}>Send</button>
        </div>


        <br/><br/>
        <div className='container'>
          <div className='row'>
            <div className='col'>
              <h2>SQL QUERY</h2>
              <textarea className="form-control custom-scroll" style={{"overflow": "scroll", "backgroundColor": "rgb(26, 23, 23)", "color": "rgb(182, 189, 54)"}}
                value={generatedSQL.map(item => `${item.sql}\n\n`).join('')}
                readOnly
                rows={5}
                cols={60}
                placeholder="SQL Query..."
              />
            </div>

            <div className='col'>
              <h2>Django ORM</h2>
              <textarea className="form-control" style={{"overflow": "scroll", "backgroundColor": "rgb(26, 23, 23)", "color": "rgb(182, 189, 54)"}}
                value={generatedSQL.map(item => `${item.django_orm}\n\n`).join('')}
                readOnly
                rows={5}
                cols={60}
                placeholder="Django ORM..."
              />
            </div>
            
          </div>
        </div>

        
        <br/><br/>
        
    </div>
  )
}

export default FileUpload;

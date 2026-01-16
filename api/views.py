from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework import status
import json
from meta_ai_api import MetaAI
from google import genai
from django.conf import settings

class FileContentView(APIView):
    parser_classes = (MultiPartParser,)

    def post(self, request, *args, **kwargs):
        uploaded_file = request.FILES.get("file")
        if not uploaded_file:
            return Response({"error": "No file uploaded"}, status=status.HTTP_400_BAD_REQUEST)

        # Read entire file content as bytes
        file_bytes = uploaded_file.read()

        # If it's text and you want string
        try:
            file_str = file_bytes.decode("utf-8")
        except UnicodeDecodeError:
            file_str = None
        print(file_str)
        return Response({
            "filename": uploaded_file.name,
            "size_bytes": uploaded_file.size,
            "content_text": file_str   # or just return summary / process
        })
    
    
class GenerateSQLView(APIView):
    def post(self, request):
        
        data = json.loads(request.body)
        print(data)
        content_query = data.get("prompt", "")
        file_content = data.get("file_content", "")
        print(file_content)
        # meta_ai = MetaAI()

        prompt = f"""You are an Advanced Text to SQL tool. I will provide you with some text from a file,
        and you will generate the corresponding SQL query and django orm, no other greetings.
        INPUT FILE CONTENT:
        {file_content}
        OUTPUT FORMAT:
            Return a strict JSON array of objects. include the exact raw sql query and a django orm query.
            Example: [{{"django_orm": "Model.objects...", "sql": "select * from..."}}] So here is the question: """ + content_query

        # response = meta_ai.prompt(message=prompt)
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        response = client.models.generate_content(
            model="gemini-2.5-flash-lite", contents=prompt, config={
                'response_mime_type': 'application/json'
            })
        # print(response.text)

        return Response({"generated_sql": response.text}, status=status.HTTP_200_OK)

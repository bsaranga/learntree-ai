"""
Test module for testing the common utilities.
"""
import json
import unittest

from application.dtos.request.document import DocumentDTO
from presentation.utils.common import url_path_matcher
from datetime import datetime
from psycopg.types.json import Jsonb

json_string = """[{"document_id":"APLUw1c7LQMUt9HgHhpsexakm","node_id":"44db653eb59bce45285b85fb607d63b04084cff0941a62c4325aaa60f0e5035c","document_type":"explanation","citations":{"1":{"source":"State","url":"https://history.state.gov/milestones/1914-1920/paris-peace","favicon":"https://imgs.search.brave.com/IGAeuxZbHQf4KnaufNNOWW5lOuO9b5XhqqkeEmhclwI/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvODgxZGNmNGFl/YTA2YjZhMmRlNTJl/Yjg2YmNlMzVlMzg5/ZjdlMzQ0NGYyZDZk/NmQ2NDFhZTJjNTkz/M2JlNDlkMy9oaXN0/b3J5LnN0YXRlLmdv/di8"},"2":{"source":"Wikipedia","url":"https://en.wikipedia.org/wiki/Treaty_of_Versailles","favicon":"https://imgs.search.brave.com/m6XxME4ek8DGIUcEPCqjRoDjf2e54EwL9pQzyzogLYk/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjQwNGZhZWY0/ZTQ1YWUzYzQ3MDUw/MmMzMGY3NTQ0ZjNj/NDUwMDk5ZTI3MWRk/NWYyNTM4N2UwOTE0/NTI3ZDQzNy9lbi53/aWtpcGVkaWEub3Jn/Lw"},"3":{"source":"Britannica","url":"https://www.britannica.com/event/Treaty-of-Versailles-1919","favicon":"https://imgs.search.brave.com/jMDHLEzOKBVbwQ7-d4wBSobNay75CY4fiZkxDsHYBkA/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNzJmYzgxOWRk/Y2FhNWI2MzQzMjQ4/MWVhZDZhNGY3ZjY0/MDgxZTM3YWU5MzYz/NGU2MzM3Y2Y2YTYz/M2IyM2Y0NC93d3cu/YnJpdGFubmljYS5j/b20v"},"4":{"source":"Ushmm","url":"https://encyclopedia.ushmm.org/content/en/article/treaty-of-versailles","favicon":"https://imgs.search.brave.com/jajic7RXQkNrv0E0Gg4DuU02QCicHSxSQRaUnlnnOQI/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNDhjNGE2YTA3/YmU0NGYxZWQ1Zjhk/OWNiYjgyZGI2YWIw/NzM4NTUyNTJlYzBj/ODM0ZDMyN2UyMDUz/NDMxNmJlZC9lbmN5/Y2xvcGVkaWEudXNo/bW0ub3JnLw"},"5":{"source":"Palace of Versailles","url":"https://en.chateauversailles.fr/discover/history/key-dates/treaty-versailles-1919","favicon":"https://imgs.search.brave.com/yLNChRWe_wH47QqurErDK98TWtQ8lXi93U4_tSBJRCM/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvMWNhMDMxZmFj/YmMyNzQwZjg1YzA0/ZmE2MGZkNWVlNmM3/YTU4ZjMzNGQ5ZDQ5/ZjljNzI2NDIxMThi/NzQ1MzViYy9lbi5j/aGF0ZWF1dmVyc2Fp/bGxlcy5mci8"},"6":{"source":"HISTORY","url":"https://www.history.com/articles/treaty-of-versailles-world-war-ii-german-guilt-effects","favicon":"https://imgs.search.brave.com/Q3Hb9clYoK7PPCYAYo6i9jwt5-NbvckNTPhjn98Ooec/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNTlkZmY0YmVi/NDY4ZGQzNTlkNTRk/ZjE0ZmJiYjRlZjg2/NDdjYTEyYWMwNGFm/ZDVmODljYzUxNGVh/ZGNlMDU1YS93d3cu/aGlzdG9yeS5jb20v"},"7":{"source":"University of Denver","url":"https://www.du.edu/news/qa-what-does-versailles-treaty-teach-us-about-aftermath-war","favicon":"https://imgs.search.brave.com/ZclUkLaiO__z4pkIK7QofbzC5OFpROkaj3RDPIOl6Ho/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvYjY2MTE1YjM4/NWM3M2ZmNDNhYjZk/ZTQyN2M2ODFmN2Ux/MDdjZmZiMWM3NDAy/NGEzNjNhNzg5NGIz/ODRlZjU1ZC93d3cu/ZHUuZWR1Lw"},"8":{"source":"State","url":"https://2001-2009.state.gov/r/pa/ho/time/wwi/89875.htm","favicon":"https://imgs.search.brave.com/QlaaxeAHb6geiFESdEvcSox4PrTCGnknPS0yBwPUHRU/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvY2UyNTRhMjBj/M2I0YjZlZTdmNjEw/MTMxMjE5MTRiZmRm/MDlkMjUwNDAyMDY3/ZGYyZWMzYmZmMjY1/MDhmMzk4Ni8yMDAx/LTIwMDkuc3RhdGUu/Z292Lw"},"9":{"source":"Imperial War Museums","url":"https://www.iwm.org.uk/history/how-europe-went-to-war-in-1939","favicon":"https://imgs.search.brave.com/EPBz041V5sT597T4-T7H6H-WKdn5Gztss3yAzuv8StU/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjAwNWE5YTgw/ZjM0NmE5NzNhMmQ3/YmIxMWE4MGRhM2Rh/MGMzZGUxMTNjY2E2/MmIyMmFiNTkwZDI4/ZTA3OTE3MS93d3cu/aXdtLm9yZy51ay8"},"10":{"source":"Culture","url":"https://www.nationalgeographic.com/culture/article/treaty-versailles-ended-wwi-started-wwii","favicon":"https://imgs.search.brave.com/MrKdTjLmLA0ZEoDSAKvt9czkD4rAWXEJwH4vvmLuIis/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvOWY0YjRiMDI4/YzlhYzc1MmFmZWE0/Zjk5ZTBlNDVlN2M2/ZGMxNWIxOTcxMzhh/ZDNiMzZiMzU3ODcw/ZWZjZDJiZS93d3cu/bmF0aW9uYWxnZW9n/cmFwaGljLmNvbS8"}},"info_box":[{"title":"Article 231 of the Treaty of Versailles","url":"https://en.wikipedia.org/wiki/Article_231_of_the_Treaty_of_Versailles","is_source_local":false,"is_source_both":false,"description":"opening article of the reparations section of the Treaty of Versailles; served as a legal basis to compel Germany to pay reparations for the war","family_friendly":true,"type":"infobox","position":2,"long_desc":"Article 231, often known as the \\"War Guilt\\" clause, was the opening article of the reparations section of the Treaty of Versailles, which ended the First World War between the German Empire and the Allied and Associated Powers. The article did not use the word guilt but it served as a legal ...","attributes":[["Country","France"]],"profiles":[{"name":"Wikipedia","url":"https://en.wikipedia.org/wiki/Article_231_of_the_Treaty_of_Versailles","long_name":"en.wikipedia.org","img":"https://imgs.search.brave.com/m6XxME4ek8DGIUcEPCqjRoDjf2e54EwL9pQzyzogLYk/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjQwNGZhZWY0/ZTQ1YWUzYzQ3MDUw/MmMzMGY3NTQ0ZjNj/NDUwMDk5ZTI3MWRk/NWYyNTM4N2UwOTE0/NTI3ZDQzNy9lbi53/aWtpcGVkaWEub3Jn/Lw"},{"name":"Wikidata","url":"http://www.wikidata.org/entity/Q2247294","long_name":"wikidata.org","img":"https://imgs.search.brave.com/8vIq-V97PH8S0N-pyaeHgq_gFHOA8hXjBunynHio-Uw/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvYzdkMGIyYTky/OTJjN2RjNDEyNWYx/MGQxNjAzNmZlNDk4/ZTRmNDczNjk0ZTZl/N2IxZjI0NTVkMGE3/YTBiYjEzYi93d3cu/d2lraWRhdGEub3Jn/Lw"}],"ratings":[],"providers":[{"type":"external","name":"Wikipedia","url":"https://en.wikipedia.org/wiki/Article_231_of_the_Treaty_of_Versailles","img":"https://imgs.search.brave.com/m6XxME4ek8DGIUcEPCqjRoDjf2e54EwL9pQzyzogLYk/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjQwNGZhZWY0/ZTQ1YWUzYzQ3MDUw/MmMzMGY3NTQ0ZjNj/NDUwMDk5ZTI3MWRk/NWYyNTM4N2UwOTE0/NTI3ZDQzNy9lbi53/aWtpcGVkaWEub3Jn/Lw"}],"images":[{"src":"https://imgs.search.brave.com/tG6VUbIH9rylzkJTt_SutORMarY_5cUai3EI0f6jOEw/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvY29tbW9ucy80/LzQwL1BhcmlzX1Bl/YWNlX0NvbmZlcmVu/Y2UuanBn","alt":"Article 231 of the Treaty of Versailles - Wikipedia","original":"https://upload.wikimedia.org/wikipedia/commons/4/40/Paris_Peace_Conference.jpg","logo":false}],"subtype":"generic","found_in_urls":[]},{"title":"War guilt question","url":"https://en.wikipedia.org/wiki/War_guilt_question","is_source_local":false,"is_source_both":false,"description":"debate about the level of responsibility of Germany in the First World War","family_friendly":true,"type":"infobox","position":8,"long_desc":"The war guilt question (German: Kriegsschuldfrage) is the public debate that took place in Germany for the most part during the Weimar Republic, to establish Germany's share of responsibility in the causes of the First World War. Structured in several phases, and largely determined by the impact ...","attributes":[["Country","Germany"]],"profiles":[{"name":"Wikipedia","url":"https://en.wikipedia.org/wiki/War_guilt_question","long_name":"en.wikipedia.org","img":"https://imgs.search.brave.com/m6XxME4ek8DGIUcEPCqjRoDjf2e54EwL9pQzyzogLYk/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjQwNGZhZWY0/ZTQ1YWUzYzQ3MDUw/MmMzMGY3NTQ0ZjNj/NDUwMDk5ZTI3MWRk/NWYyNTM4N2UwOTE0/NTI3ZDQzNy9lbi53/aWtpcGVkaWEub3Jn/Lw"},{"name":"Wikidata","url":"http://www.wikidata.org/entity/Q16650756","long_name":"wikidata.org","img":"https://imgs.search.brave.com/8vIq-V97PH8S0N-pyaeHgq_gFHOA8hXjBunynHio-Uw/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvYzdkMGIyYTky/OTJjN2RjNDEyNWYx/MGQxNjAzNmZlNDk4/ZTRmNDczNjk0ZTZl/N2IxZjI0NTVkMGE3/YTBiYjEzYi93d3cu/d2lraWRhdGEub3Jn/Lw"},{"name":"Factgrid","url":"https://database.factgrid.de/wiki/Item:Q1214283","long_name":"database.factgrid.de","img":"https://imgs.search.brave.com/Y4GVCxns0ufnVJXNemUuli_ROsbHHxdGDadHRxckUVg/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNWQzZGM4MGFk/NDlhMmMxNThlYTlj/YmM5OTYxZTRhOTQ2/ZWRjM2I2YjM3MWZm/NzFmODAxMGUwOGMx/ZDcyODVkZC9kYXRh/YmFzZS5mYWN0Z3Jp/ZC5kZS8"}],"ratings":[],"providers":[{"type":"external","name":"Wikipedia","url":"https://en.wikipedia.org/wiki/War_guilt_question","img":"https://imgs.search.brave.com/m6XxME4ek8DGIUcEPCqjRoDjf2e54EwL9pQzyzogLYk/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNjQwNGZhZWY0/ZTQ1YWUzYzQ3MDUw/MmMzMGY3NTQ0ZjNj/NDUwMDk5ZTI3MWRk/NWYyNTM4N2UwOTE0/NTI3ZDQzNy9lbi53/aWtpcGVkaWEub3Jn/Lw"}],"images":[{"src":"https://imgs.search.brave.com/_XglAxjfr3Y48jr9Je0qej9X80kWEyBJmkhpjiL5fow/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvY29tbW9ucy90/aHVtYi80LzRlL1dX/SWNoYXJ0WC5zdmcv/OTYwcHgtV1dJY2hh/cnRYLnN2Zy5wbmc","alt":"War guilt question - Wikipedia","original":"https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/WWIchartX.svg/960px-WWIchartX.svg.png","logo":true}],"subtype":"generic","found_in_urls":[]}],"explanation":[{"passage":"The War Guilt Clause, formally known as Article 231 of the Treaty of Versailles, was a pivotal provision that assigned sole responsibility for World War I to Germany and its allies. This clause not only blamed Germany for the war but also laid the groundwork for reparations that Germany was obligated to pay, shaping the political landscape of post-war Europe. The clause was seen as particularly humiliating by the German populace, as it forced them to accept complete responsibility for a conflict that many believed was initiated by other powers, particularly Austria-Hungary and Russia.","citation_id":[1,6,7]},{"passage":"The imposition of the War Guilt Clause had significant repercussions. It fueled a sense of resentment and humiliation among Germans, contributing to the rise of extremist political movements, including Nazism, in the interwar period. Many Germans viewed the clause as a 'Diktat'—a dictated peace that was forced upon them without their input. This sentiment was exacerbated by the harsh reparations that followed, which many believed were unjust and economically crippling. The perception that the treaty was excessively punitive helped to undermine the Weimar Republic and fostered a climate of political instability.","citation_id":[2,4,8]},{"passage":"Historically, the War Guilt Clause has been a subject of intense debate. While it was intended to provide a legal basis for reparations, the wording of the clause did not explicitly use the term 'guilt,' leading to various interpretations. Some historians argue that the clause was manipulated by German politicians for propaganda purposes, claiming it implied full war guilt. This narrative was used to rally support against the Weimar government and to justify the rise of nationalist sentiments. The clause's legacy continued to influence German politics and society, as it became a focal point for discussions about national identity and historical responsibility.","citation_id":[3,5,9]},{"passage":"The Treaty of Versailles, signed on June 28, 1919, was not just a peace treaty but a complex document that reshaped the geopolitical landscape of Europe. The War Guilt Clause was a crucial element of this treaty, reflecting the victors' desire to hold Germany accountable for the war. However, the treaty's harsh terms and the perception of injustice it created contributed to a volatile political environment in Germany, ultimately paving the way for World War II. The failure to effectively address the grievances stemming from the treaty and the War Guilt Clause is often cited as a significant factor in the resurgence of militarism and nationalism in Germany during the 1930s.","citation_id":[10]}],"timestamp":"2025-05-01T05:06:30.539Z"}]"""

class CommonUtilityTests(unittest.TestCase):
    """
    Test all utilities here
    """
    def test_match_url(self):
        """Match URL paths with regex patterns"""
        path: str = "/cmap"
        pattern: str = r"/cmap(/[\w]+)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_match_url_with_id(self):
        """Match URL paths with regex patterns"""
        path: str = "/cmap/09fsud0fhhs"
        pattern: str = r"/cmap(/[\w]+)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url(self):
        """Match URL paths with regex patterns"""
        path: str = "/openapi.json"
        pattern: str = r"/openapi.json"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url_with_params(self):
        """Match URL paths with regex patterns"""
        path: str = "/user?email=bsaranga@gmail.com"
        pattern: str = r"/user(\?.*)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url_with_mult_params(self):
        """Match URL paths with regex patterns"""
        path: str = "/user?email=bsaranga@gmail.com&name=Saranga"
        pattern: str = r"/user(\?.*)?"
        self.assertTrue(url_path_matcher(path, pattern))

    def test_fixed_url_with_any_path_and_param(self):
        """Match URL paths with regex patterns"""
        path: str = "/dev/memcache"
        pattern: str = r"/dev(/[\w]+)?(\?.*)?"
        self.assertTrue(url_path_matcher(path, pattern))

class DateTimeConversionTests(unittest.TestCase):
    """
    Test all utilities here
    """
    def test_iso_date_string_to_python_date_time_conversion(self):
        """Match URL paths with regex patterns"""
        date_str: str = "2021-09-01T00:00:00Z"
        date_time_obj = datetime.strptime(date_str, "%Y-%m-%dT%H:%M:%SZ")
        self.assertEqual(date_time_obj, datetime(2021, 9, 1, 0, 0))

class SerializationTests(unittest.TestCase):
    """
    Test all utilities here
    """
    def test_document_deserialization(self):
        """JSON string to pydantic dict conversion"""
        documents = [DocumentDTO(**doc) for doc in json.loads(json_string)]
        self.assertEqual(len(documents), 1)
        self.assertIsInstance(documents[0], DocumentDTO)
        
class DateTimeConversionTests2(unittest.TestCase):
    """
    Test all utilities here
    """

    def test_iso_datetime_string_to_python_date_time_conversion(self):
        """Convert ISO time string to Python datetime object"""
        time_str: str = "2021-09-01T14:30:00Z"
        date_time_obj = datetime.strptime(time_str, "%Y-%m-%dT%H:%M:%SZ")
        self.assertEqual(date_time_obj, datetime(2021, 9, 1, 14, 30))
    
    def test_python_date_time_to_iso_string_conversion(self):
        """Convert Python datetime object to ISO time string"""
        date_time_obj = datetime(2021, 9, 1, 14, 30)
        iso_string = date_time_obj.strftime("%Y-%m-%dT%H:%M:%SZ")
        self.assertEqual(iso_string, "2021-09-01T14:30:00Z")
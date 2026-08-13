import json, urllib.request, urllib.error
BASE='http://localhost:8000'
try:
    with urllib.request.urlopen(BASE + '/products/') as resp:
        data = json.loads(resp.read().decode())
        print('COUNT', len(data))
        if data:
            import pprint
            pprint.pprint(data[0])
        else:
            print('No products returned')
except Exception as e:
    print('ERROR', type(e).__name__, e)

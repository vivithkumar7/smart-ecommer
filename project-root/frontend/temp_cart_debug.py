import json
import urllib.request
import urllib.error

products_url = 'http://localhost:8000/products/'
cart_url = 'http://localhost:8000/cart/'

try:
    req = urllib.request.Request(products_url, headers={'Accept': 'application/json'})
    resp = urllib.request.urlopen(req)
    products = json.loads(resp.read().decode())
    print('PRODUCT_COUNT', len(products))
    if products:
        print('FIRST_PRODUCT', products[0])
        body = json.dumps({'product_id': products[0]['id'], 'quantity': 1}).encode('utf-8')
        print('REQ_BODY', body.decode())
        req2 = urllib.request.Request(cart_url, data=body, headers={'Content-Type': 'application/json'})
        try:
            resp2 = urllib.request.urlopen(req2)
            print('CART_STATUS', resp2.status)
            print('CART_RESP', resp2.read().decode())
        except urllib.error.HTTPError as e:
            print('CART_HTTP', e.code)
            print(e.read().decode())
except Exception as exc:
    print('ERROR', type(exc).__name__, exc)

import { describe, expect, it, vi } from 'vitest'
import { useSubscription } from '@/composables/useSubscription'
import { useSubscriptionForm } from '@/composables/useSubscriptionForm'
import { ShortUrlService } from '@/services/shortUrlService'

const subscription = useSubscription('https://backend.example')
const basicUrl =
  'https://backend.example/sub?target=clash&url=' +
  encodeURIComponent('https://one.example/sub|vmess://node') +
  '&insert=false'

describe('subscription parsing', () => {
  it('returns long subscription URLs without fetching', async () => {
    const fetchUrl = vi.fn()
    await expect(ShortUrlService.resolveUrl(basicUrl, fetchUrl)).resolves.toBe(basicUrl)
    expect(fetchUrl).not.toHaveBeenCalled()
  })

  it('expands a short URL even when its path contains target', async () => {
    const fetchUrl = vi.fn().mockResolvedValue({ url: basicUrl })
    await expect(
      ShortUrlService.resolveUrl('https://short.example/target-in-path', fetchUrl)
    ).resolves.toBe(basicUrl)
    expect(fetchUrl).toHaveBeenCalledWith('https://short.example/target-in-path', {
      method: 'GET',
      redirect: 'follow'
    })
  })

  it('reports short-link expansion errors with their cause', async () => {
    const cause = new Error('network')
    const fetchUrl = vi.fn().mockRejectedValue(cause)
    await expect(
      ShortUrlService.resolveUrl('https://short.example/a', fetchUrl)
    ).rejects.toMatchObject({
      message: '解析短链接失败，请检查短链接服务端是否配置跨域',
      cause
    })
  })

  it('rejects blank and incomplete URLs', () => {
    expect(subscription.parseUrl('   ')).toEqual({
      success: false,
      message: '订阅链接不能为空'
    })
    expect(subscription.parseUrl('https://backend.example/sub?foo=bar')).toEqual({
      success: false,
      message: '请输入正确的订阅地址!'
    })
  })

  it('keeps enabled UDP for new forms and unspecified UDP for imported basic links', () => {
    expect(useSubscriptionForm().form.udp).toBe(true)
    const { success, form } = subscription.parseUrl(basicUrl)
    expect(success).toBe(true)
    expect(form.sourceSubUrl).toBe('https://one.example/sub\nvmess://node')
    expect(form.udp).toBe(null)
    expect(form.emoji).toBe(false)
    expect(form.scv).toBe(false)
    expect(form.expand).toBe(false)
    expect(form.new_name).toBe(false)
    expect(new URL(subscription.makeUrl(form, '2')).searchParams.has('udp')).toBe(false)
  })

  it('returns fresh optional fields and nested template state on every import', () => {
    const first = subscription.parseUrl(basicUrl)
    first.form.remoteConfig = 'https://stale.example/config.ini'
    first.form.tpl.clash.doh = true
    first.customParams.push({ name: 'old', value: 'value' })
    const second = subscription.parseUrl(basicUrl)
    expect(second.form.remoteConfig).toBe('')
    expect(second.form.tpl.clash.doh).toBe(false)
    expect(second.customParams).toEqual([])
  })

  it('round-trips User-Agent, advanced options and repeated custom parameters', () => {
    const { form } = useSubscriptionForm()
    Object.assign(form, {
      clientType: 'clash',
      sourceSubUrl: 'https://one.example/sub\r\nvmess://fake-node\nss://fake-node',
      remoteConfig: 'https://config.example/a.ini',
      includeRemarks: '香港|日本',
      userAgent: 'Clash Meta',
      emoji: false
    })
    form.tpl.clash.doh = true
    const customParams = [
      { name: 'x option', value: 'a&b' },
      { name: 'x option', value: '' }
    ]
    const url = subscription.makeUrl(form, '2', customParams)
    const parsed = subscription.parseUrl(url)

    expect(parsed.success).toBe(true)
    expect(parsed.form.sourceSubUrl).toBe(
      'https://one.example/sub\nvmess://fake-node\nss://fake-node'
    )
    expect(parsed.form.remoteConfig).toBe(form.remoteConfig)
    expect(parsed.form.includeRemarks).toBe(form.includeRemarks)
    expect(parsed.form.userAgent).toBe(form.userAgent)
    expect(parsed.form.emoji).toBe(false)
    expect(parsed.form.tpl.clash.doh).toBe(true)
    expect(parsed.customParams).toEqual(customParams)
    expect(subscription.makeUrl(parsed.form, '2', parsed.customParams)).toBe(url)
  })

  it('restores Surge target and version without adding ver to custom parameters', () => {
    const result = subscription.parseUrl(basicUrl.replace('target=clash', 'target=surge&ver=5'))
    expect(result.success).toBe(true)
    expect(result.form.clientType).toBe('surge&ver=5')
    expect(result.customParams).toEqual([])
  })
})

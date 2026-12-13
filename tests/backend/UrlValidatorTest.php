<?php

declare(strict_types=1);

namespace OCA\Nokqrgenerator\Tests\Backend;

use OCA\Nokqrgenerator\Service\UrlValidator;
use PHPUnit\Framework\TestCase;

class UrlValidatorTest extends TestCase {
	private UrlValidator $validator;

	protected function setUp(): void {
		$this->validator = new UrlValidator();
	}

	public function testAcceptsHttpAndHttpsUrls(): void {
		self::assertTrue($this->validator->isValid('https://example.com/path?q=qr'));
		self::assertTrue($this->validator->isValid('http://example.com'));
	}

	public function testRejectsUnsupportedSchemesAndMalformedUrls(): void {
		self::assertFalse($this->validator->isValid('javascript:alert(1)'));
		self::assertFalse($this->validator->isValid('not a url'));
		self::assertFalse($this->validator->isValid(''));
	}

	public function testTrimsInputAndRejectsOversizedUrls(): void {
		self::assertTrue($this->validator->isValid('  https://example.com  '));
		self::assertFalse($this->validator->isValid('https://example.com/' . str_repeat('a', 2050)));
	}
}

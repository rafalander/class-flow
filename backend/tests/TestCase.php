<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Simula requisições vindas do SPA: sem isso, o Sanctum não reconhece
        // a requisição como "stateful" (a sessão nunca é iniciada em testes),
        // já que no navegador real esse header é enviado automaticamente.
        $this->withHeader('Referer', config('app.frontend_url', 'http://localhost:5173'));
    }
}
